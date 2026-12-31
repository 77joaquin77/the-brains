"""Run: python3 -m unittest -v   (no accounts or network needed)"""
import contextlib
import io
import unittest
from decimal import Decimal
from unittest import mock

import bot

GID = "gid://shopify/Order/77"


def usd(amount):
    return {"shopMoney": {"amount": str(amount)}}


def line(sku="CJ-v1", quantity=2, price=30, remaining=None):
    return {"id": "line-" + sku, "sku": sku, "totalQuantity": quantity,
            "remainingQuantity": quantity if remaining is None else remaining,
            "lineItem": {"discountedUnitPriceAfterAllDiscountsSet": usd(price)}}


def order(**changes):
    o = {"id": GID, "name": "#1001", "tags": [], "test": False, "cancelledAt": None, "displayFinancialStatus": "PAID",
         "risk": {"recommendation": "ACCEPT", "assessments": [{"riskLevel": "LOW"}]},
         "currentTotalPriceSet": usd(65), "currentTotalTaxSet": usd(5),
         "shippingAddress": {"name": "A B", "address1": "1 Main St", "address2": None, "city": "Austin",
                             "province": "Texas", "zip": "78701", "country": "United States",
                             "countryCodeV2": "US", "phone": "5551234567"},
         "fulfillmentOrders": {"pageInfo": {"hasNextPage": False}, "nodes": [
             {"id": "fo1", "status": "OPEN", "lineItems": {"pageInfo": {"hasNextPage": False}, "nodes": [line()]}}]}}
    o.update(changes)
    return o


class FakeShop:
    def __init__(self, *orders, variants=(), products=()):
        self.lists = {"orders": orders, "productVariants": variants, "products": products}
        self.orders, self.calls, self.fail_tag = orders, [], False

    def pages(self, query, field):
        return iter(self.lists[field])

    def gql(self, query, **v):
        if query == bot.ORDER:
            return {"order": next(o for o in self.orders if o["id"] == v["id"])}
        if query == bot.LOCATION:
            return {"locations": {"nodes": [{"id": "loc"}]}}
        self.calls.append((query, v))
        return {"productSet": {"product": {"id": "p", "title": "T"}}}

    def tag(self, o, add=(), remove=()):
        if self.fail_tag:
            raise bot.ApiError("connection lost")
        o["tags"] = [t for t in o["tags"] if t not in remove] + list(add)


class FakeCJ:
    """Stands in for bot.http and follows CJ's documented order flow."""

    def __init__(self):
        self.balance, self.price, self.stock, self.bill = 100, 10, 50, 25.0
        self.orders, self.charged, self.lose_pay_reply, self.block = {}, [], False, False
        self.catalog, self.scores = [], {}

    def __call__(self, method, url, headers=None, body=None, retry=False, form=False):
        path = url.split("/v1/")[1].split("?")[0]
        ok = lambda data: {"code": 200, "result": True, "data": data}
        cart = lambda data: {"code": 200, "success": True, "data": data}
        o = next(iter(self.orders.values()), None)
        if path == "authentication/getAccessToken":
            return ok({"accessToken": "t"})
        if path == "shopping/pay/getBalance":
            return ok({"amount": self.balance})
        if path == "product/variant/queryByVid":
            return ok({"variantSellPrice": self.price, "inventories": [
                {"countryCode": "CN", "totalInventory": self.stock}, {"countryCode": "US", "totalInventory": 999}]})
        if path == "logistic/freightCalculate":
            return ok([{"logisticAging": "30-50", "logisticPrice": 1, "logisticName": "Slow"},
                       {"logisticAging": "7-12", "logisticPrice": 5, "logisticName": "Packet"},
                       {"logisticAging": "2-4", "logisticPrice": 20, "logisticName": "Express"}])
        if path == "product/query":
            pid = url.split("pid=")[1]
            return ok({"pid": pid, "productNameEn": "Lamp", "productImageSet": ["https://x/1.jpg"], "variants": [
                {"vid": "v1", "variantKey": "Black", "variantSellPrice": self.price},
                {"vid": "v2", "variantKey": "Black", "variantSellPrice": self.price}]})
        if path == "product/listV2":
            return ok({"content": [{"productList": self.catalog}]})
        if path == "product/productComments":  # this endpoint reports success as code 0
            scores = self.scores.get(url.split("pid=")[1].split("&")[0], [])
            return {"success": True, "code": 0, "data": {"list": [{"score": str(n)} for n in scores]}}
        if path == "shopping/order/createOrderV2":
            o = self.orders.setdefault(body["orderNumber"], {
                "orderId": "SD1", "orderStatus": "CREATED", "cjOrderId": None, "trackNumber": None,
                "isSandbox": body["isSandbox"], "body": body})
            return ok({"orderId": o["orderId"], "logisticsMiss": False})
        if path == "shopping/order/getOrderDetail":
            return ok(dict(o))
        if path == "shopping/order/addCart":
            if self.block:
                return cart({"addSuccessOrders": [], "interceptOrders": [
                    {"interceptReason": [{"completeTip": "Phone Missing."}]}]})
            o["orderStatus"] = "IN_CART"
            return cart({"addSuccessOrders": body["cjOrderIdList"]})
        if path == "shopping/order/addCartConfirm":
            o.update(orderStatus="UNPAID", cjOrderId="SHIP1")
            return cart({"result": 0, "shipmentsId": "SHIP1"})
        if path == "shopping/order/saveGenerateParentOrder":
            return cart({"result": 0, "payId": "PAY1", "orderMoney": self.bill})
        if path == "shopping/pay/payBalanceV2":
            assert not retry, "payment must never be repeated automatically"
            assert o["orderStatus"] == "UNPAID" and body == {"shipmentOrderId": "SHIP1", "payId": "PAY1"}
            o["orderStatus"] = "UNSHIPPED"
            if not o["isSandbox"]:
                self.charged.append(self.bill)
            if self.lose_pay_reply:
                raise bot.ApiError("timeout")
            return ok("SHIP1")
        raise AssertionError("unexpected call " + path)


class BotTest(unittest.TestCase):
    def setUp(self):
        self.cj = FakeCJ()
        for p in (mock.patch.object(bot, "http", self.cj), mock.patch.object(bot.time, "sleep")):
            p.start()
            self.addCleanup(p.stop)

    def run_bot(self, shop, mode="live", job=bot.run_orders, *args, **env):
        with contextlib.redirect_stdout(io.StringIO()):
            return job(shop, bot.CJ("k"), bot.config({"MODE": mode, **env}), *args)

    def assert_held(self, o, text, **env):
        alerts = self.run_bot(FakeShop(o), **env)
        self.assertEqual(len(alerts), 1, alerts)
        self.assertIn(text, alerts[0])
        self.assertIn(bot.HOLD, o["tags"])
        self.assertEqual(self.cj.charged, [])
        self.assertEqual(self.run_bot(FakeShop(o), **env), [], "a held order alerts only once")

    def test_buys_once_then_sends_tracking_once(self):
        o = order()
        shop = FakeShop(o)
        self.assertEqual(self.run_bot(shop), [])
        self.assertEqual(self.run_bot(shop), [])
        self.assertEqual(self.cj.charged, [25.0])
        sent = self.cj.orders["shopify-77"]["body"]
        self.assertEqual((sent["payType"], sent["logisticName"], sent["products"]),
                         (3, "Packet", [{"vid": "v1", "quantity": 2}]))
        self.assertEqual(shop.calls, [])
        self.cj.orders["shopify-77"].update(orderStatus="SHIPPED", trackNumber="TRK", trackingUrl="https://t/TRK")
        self.assertEqual(self.run_bot(shop), [])
        (query, v), = shop.calls
        self.assertEqual(query, bot.FULFILL)
        self.assertTrue(v["f"]["notifyCustomer"])
        self.assertEqual(v["f"]["trackingInfo"]["number"], "TRK")
        o["fulfillmentOrders"]["nodes"][0]["lineItems"]["nodes"][0]["remainingQuantity"] = 0
        self.run_bot(shop)
        self.assertEqual(len(shop.calls), 1)

    def test_practice_changes_nothing(self):
        o = order()
        shop = FakeShop(o)
        self.assertEqual(self.run_bot(shop, "practice"), [])
        self.assertEqual((o["tags"], shop.calls, self.cj.orders, self.cj.charged), ([], [], {}, []))

    def test_practice_is_the_default(self):
        self.assertEqual(bot.config({})["mode"], "practice")

    def test_sandbox_only_touches_test_orders_and_never_charges(self):
        real, test = order(), order(id=GID + "8", name="#1002", test=True)
        self.cj.balance = 0
        self.assertEqual(self.run_bot(FakeShop(real, test), "sandbox"), [])
        self.assertEqual(real["tags"], [])
        self.assertEqual(list(self.cj.orders), ["shopify-778"])
        self.assertEqual(self.cj.orders["shopify-778"]["orderStatus"], "UNSHIPPED")
        self.assertEqual(self.cj.charged, [])

    def test_live_ignores_test_orders(self):
        self.run_bot(FakeShop(order(test=True)))
        self.assertEqual(self.cj.orders, {})

    def test_lost_payment_reply_does_not_pay_twice(self):
        shop = FakeShop(order())
        self.cj.lose_pay_reply = True
        self.assertEqual(len(self.run_bot(shop)), 1)
        self.assertEqual(self.run_bot(shop), [])
        self.assertEqual(self.cj.charged, [25.0])

    def test_crash_after_creating_does_not_order_twice(self):
        shop = FakeShop(order())
        shop.fail_tag = True
        self.assertEqual(len(self.run_bot(shop)), 1)
        shop.fail_tag = False
        self.assertEqual(self.run_bot(shop), [])
        self.assertEqual((len(self.cj.orders), self.cj.charged), (1, [25.0]))

    def test_low_balance_waits_and_resumes(self):
        o = order()
        shop = FakeShop(o)
        self.cj.balance = 3
        self.assertIn("Top up", self.run_bot(shop)[0])
        self.assertEqual(self.run_bot(shop), [])
        self.assertEqual(self.cj.orders, {})
        self.cj.balance = 100
        self.assertEqual(self.run_bot(shop), [])
        self.assertEqual((self.cj.charged, bot.LOW in o["tags"]), ([25.0], False))

    def test_balance_is_shared_between_orders(self):
        a, b = order(), order(id="gid://shopify/Order/78", name="#1002")
        self.cj.balance = 30
        self.assertIn("#1002", self.run_bot(FakeShop(a, b))[0])
        self.assertEqual(self.cj.charged, [25.0])

    def test_final_bill_is_rechecked_before_paying(self):
        self.cj.bill = 59.0  # quoted 25
        self.assert_held(order(), "margin too low")

    def test_holds(self):
        address = order()["shippingAddress"]
        self.assert_held(order(risk={"recommendation": "INVESTIGATE", "assessments": []}), "fraud")
        self.assert_held(order(shippingAddress={**address, "phone": None}), "phone")
        self.assert_held(order(shippingAddress=None), "missing")
        self.assert_held(order(currentTotalPriceSet=usd(30)), "margin too low")
        self.assert_held(order(), "MAX_ORDER_COST", MAX_ORDER_COST="24")
        self.assert_held(order(), "no shipping", MAX_SHIP_DAYS="1")
        self.cj.stock = 1
        self.assert_held(order(), "out of stock")
        self.assertEqual(self.cj.orders, {})

    def test_cj_block_reason_is_shown(self):
        self.cj.block = True
        self.assert_held(order(), "Phone Missing.")

    def test_refund_before_payment_stops_it(self):
        self.cj.orders["x"] = {"orderId": "SD1", "orderStatus": "UNPAID", "isSandbox": 0}
        self.assert_held(order(tags=["cj-id:SD1"], displayFinancialStatus="REFUNDED"), "REFUNDED")

    def test_waits(self):
        on_hold = order()
        on_hold["fulfillmentOrders"]["nodes"][0]["status"] = "ON_HOLD"
        for o in (on_hold, order(displayFinancialStatus="PENDING"), order(cancelledAt="2026-01-01"),
                  order(risk={"recommendation": "NONE", "assessments": [{"riskLevel": "PENDING"}]})):
            self.assertEqual(self.run_bot(FakeShop(o)), [])
        self.assertEqual(self.cj.orders, {})

    def test_other_products_in_the_order_are_left_alone(self):
        o = order(currentTotalPriceSet=usd(165))
        o["fulfillmentOrders"]["nodes"][0]["lineItems"]["nodes"].append(line("MUG", 1, 100))
        self.assertEqual(self.run_bot(FakeShop(o)), [])
        self.assertEqual(self.cj.orders["shopify-77"]["body"]["products"], [{"vid": "v1", "quantity": 2}])
        self.cj.orders.clear()
        self.cj.charged.clear()
        o = order(currentTotalPriceSet=usd(125))  # the mug's money must not hide a loss on ours
        o["fulfillmentOrders"]["nodes"][0]["lineItems"]["nodes"].append(line("MUG", 1, 100))
        self.assert_held(o, "margin too low")

    def test_one_bad_order_does_not_stop_the_rest(self):
        self.assertEqual(len(self.run_bot(FakeShop(order(id="bad", risk=None), order()))), 1)
        self.assertEqual(self.cj.charged, [25.0])

    def test_sync(self):
        v = {"id": "V", "sku": "CJ-v1", "price": "16.00", "product": {"id": "P", "title": "Lamp"},
             "inventoryItem": {"id": "I", "tracked": True, "inventoryLevels": {"nodes": [
                 {"location": {"id": "L"}, "quantities": [{"quantity": 9}]}]}}}
        shop = FakeShop(variants=[v])
        self.run_bot(shop, "practice", bot.run_sync)
        self.assertEqual(shop.calls, [])
        self.cj.stock = 0
        self.run_bot(shop, "live", bot.run_sync)
        (_, stock), (_, price) = shop.calls
        self.assertEqual(stock["input"]["quantities"][0]["quantity"], 0)
        self.assertEqual(price["variants"], [{"id": "V", "price": "30.99"}])  # landed 15 x 2
        v["price"], v["inventoryItem"]["inventoryLevels"]["nodes"][0]["quantities"][0]["quantity"] = "20.00", 0
        shop.calls.clear()
        self.run_bot(shop, "live", bot.run_sync)
        self.assertEqual(shop.calls, [], "profitable price and correct stock stay as they are")

    def test_import_creates_a_draft(self):
        shop = FakeShop()
        self.run_bot(shop, "practice", bot.run_import, "pid")
        product = shop.calls[0][1]["input"]
        self.assertEqual(product["status"], "DRAFT")
        self.assertEqual([v["sku"] for v in product["variants"]], ["CJ-v1", "CJ-v2"])
        self.assertEqual([v["name"] for v in product["productOptions"][0]["values"]], ["Black", "Black v2"])
        self.assertEqual(product["variants"][0]["price"], "30.99")

    def candidate(self, pid, listed=100, days_old=10, **changes):
        return {"id": pid, "nameEn": "Item " + pid, "listedNum": listed, "categoryId": "cat-" + pid,
                "createAt": (bot.time.time() - days_old * 86400) * 1000, **changes}

    def picks(self, shop=None, **env):
        shop = shop or FakeShop()
        alerts = self.run_bot(shop, "practice", bot.run_pick, **env)
        products = [v["input"] for q, v in shop.calls if q == bot.PRODUCT_SET]
        self.assertTrue(all(p["status"] == "DRAFT" for p in products))
        return [p["tags"][1] for p in products], alerts

    def test_pick_prefers_rising_products_and_filters_bad_ones(self):
        self.cj.catalog = [
            self.candidate("saturated", 900, days_old=2000), self.candidate("rising", 400), self.candidate("ok", 200),
            self.candidate("hated", 999), self.candidate("brand", 999, nameEn="Nike style shoes"),
            self.candidate("owned", 999), self.candidate("custom", 999, customization=1),
            self.candidate("twin", 300, categoryId="cat-rising"), self.candidate("extra", 5),
            self.candidate("nameless", 999, nameEn=None), self.candidate("odd", 999)]
        self.cj.scores = {"odd": ["?"], "hated": [1, 2, 5], "rising": [5, 4, 5]}
        shop = FakeShop(products=[{"id": "x", "tags": ["cj-bot", "cj-pid:owned"]}])
        got, alerts = self.picks(shop)
        self.assertEqual(got, ["cj-pid:rising", "cj-pid:ok", "cj-pid:saturated"])
        self.assertIn("3 new picks", alerts[0])

    def test_pick_respects_price_range_and_reports_nothing_found(self):
        self.cj.catalog = [self.candidate("a")]
        self.cj.price = 90
        got, alerts = self.picks()
        self.assertEqual(got, [])
        self.assertIn("no product passed", alerts[0])
        self.cj.price = 10
        self.assertEqual(self.picks(PICKS="1", NICHE="lamp, dog toy")[0], ["cj-pid:a"])

    def test_blocked_words_match_whole_words_only(self):
        for bad in ("Pokemon Plush", "Folding KNIFE", "Weight Loss Belt", "Lock Pick Set"):
            self.assertTrue(bot.BLOCKED.search(bad), bad)
        for fine in ("Pineapple Lamp", "Pillow", "Stunning Vase", "Sunglasses"):
            self.assertFalse(bot.BLOCKED.search(fine), fine)

    def test_settings(self):
        for bad in ({"MODE": "yes"}, {"MIN_MARGIN": "1"}, {"MARKUP": "1"}, {"USD_RATE": "0"}):
            with self.assertRaises(SystemExit):
                bot.config(bad)
        c = bot.config({"USD_RATE": "0.9"})
        self.assertEqual(bot.retail(Decimal("10"), c), Decimal("18.99"))


if __name__ == "__main__":
    unittest.main()
