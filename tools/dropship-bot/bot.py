#!/usr/bin/env python3
"""Shopify + CJdropshipping bot. Commands: orders | sync | pick | import <CJ product id>.

MODE=practice (default) only reports what it would do. MODE=sandbox runs Shopify
test orders through CJ's fake payments. MODE=live spends real money.
pick and import work in every mode and only ever create draft products.
Progress is stored as tags on the Shopify order, so the bot needs no database.
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from decimal import ROUND_CEILING, Decimal

API_VERSION = "2026-10"
SKU = "CJ-"  # a variant is ours when its SKU is CJ-<CJ variant id>
HOLD, LOW, PLACED = "cj-hold", "cj-low-balance", "cj-id:"
CJ_BUSY = {1006, 500, -98, 601, 1600000, 1600200}  # CJ says: wait and send the same request again

ORDERS = """query($after: String) { orders(first: 50, after: $after, query: "status:open") {
  pageInfo { hasNextPage endCursor }
  nodes { id name tags test displayFinancialStatus } } }"""
ORDER = """query($id: ID!) { order(id: $id) {
  id name tags test cancelledAt displayFinancialStatus
  risk { recommendation assessments { riskLevel } }
  currentTotalPriceSet { shopMoney { amount } }
  currentTotalTaxSet { shopMoney { amount } }
  shippingAddress { name address1 address2 city province zip country countryCodeV2 phone }
  fulfillmentOrders(first: 5) { pageInfo { hasNextPage } nodes { id status
    lineItems(first: 30) { pageInfo { hasNextPage } nodes { id sku totalQuantity remainingQuantity
      lineItem { discountedUnitPriceAfterAllDiscountsSet { shopMoney { amount } } } } } } } } }"""
VARIANTS = """query($after: String) { productVariants(first: 50, after: $after, query: "sku:CJ-*") {
  pageInfo { hasNextPage endCursor }
  nodes { id sku price product { id title }
    inventoryItem { id tracked inventoryLevels(first: 1) { nodes {
      location { id } quantities(names: ["available"]) { quantity } } } } } } }"""
PRODUCTS = """query($after: String) { products(first: 100, after: $after, query: "tag:cj-bot") {
  pageInfo { hasNextPage endCursor } nodes { id tags } } }"""
LOCATION = "{ locations(first: 1) { nodes { id } } }"
CURRENCY = "{ shop { currencyCode } }"
TAGS_ADD = "mutation($id: ID!, $tags: [String!]!) { tagsAdd(id: $id, tags: $tags) { userErrors { message } } }"
TAGS_REMOVE = "mutation($id: ID!, $tags: [String!]!) { tagsRemove(id: $id, tags: $tags) { userErrors { message } } }"
FULFILL = """mutation($f: FulfillmentInput!) { fulfillmentCreate(fulfillment: $f) {
  fulfillment { id } userErrors { message } } }"""
SET_STOCK = """mutation($input: InventorySetQuantitiesInput!, $key: String!) {
  inventorySetQuantities(input: $input) @idempotent(key: $key) { userErrors { message } } }"""
SET_PRICE = """mutation($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
  productVariantsBulkUpdate(productId: $productId, variants: $variants) { userErrors { message } } }"""
PRODUCT_SET = """mutation($input: ProductSetInput!) { productSet(synchronous: true, input: $input) {
  product { id title } userErrors { message } } }"""

# Never picked: famous brands (counterfeit risk) and goods Shopify, card processors or ad platforms restrict.
BLOCKED = re.compile(r"""\b(nike|adidas|gucci|chanel|prada|dior|louis\ vuitton|rolex|supreme|apple|airpods?|iphone|samsung
    |disney|marvel|pokemon|pikachu|hello\ kitty|sanrio|stanley|dyson|lego|barbie|labubu|stitch|nfl|nba|fifa
    |vapes?|e-?cigarettes?|tobacco|cbd|hemp|knife|knives|daggers?|swords?|guns?|ammo|tasers?|stun|pepper\ spray
    |supplements?|pills?|capsules?|slimming|weight\ loss|medical|sex|sexy|erotic|adult\ toys?|lock\ ?pick
    |car\ seats?|cribs?|baby\ sleep\w*)\b""", re.I | re.X)
PICK_PRICE = (Decimal(15), Decimal(80))  # USD selling price: enough margin to advertise, still an impulse buy


class ApiError(Exception):
    pass


class Refused(ApiError):
    """CJ understood the request and said no, so repeating it is pointless."""


class Hold(Exception):
    """The order needs a human."""


def http(method, url, headers=None, body=None, retry=False, form=False):
    """JSON request. Only retried when the caller says repeating it is harmless."""
    data = None if body is None else (urllib.parse.urlencode(body) if form else json.dumps(body)).encode()
    kind = "application/x-www-form-urlencoded" if form else "application/json"
    req = urllib.request.Request(url, data, {
        "Content-Type": kind, "User-Agent": "dropship-bot/1.0", **(headers or {})}, method=method)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            error, transient = f"HTTP {e.code} {e.read()[:200]!r}", e.code == 429 or e.code >= 500
        except (OSError, ValueError) as e:
            error, transient = type(e).__name__, True
        if not (retry and transient and attempt < 3):
            raise ApiError(f"{method} {urllib.parse.urlsplit(url).netloc}: {error}")
        time.sleep(2 ** (attempt + 1))


class Shopify:
    def __init__(self, store, client_id, secret):
        self.base = f"https://{store}/admin"
        token = http("POST", f"{self.base}/oauth/access_token", retry=True, form=True, body={
            "client_id": client_id, "client_secret": secret, "grant_type": "client_credentials"})
        self.headers = {"X-Shopify-Access-Token": token["access_token"]}

    def gql(self, query, **variables):
        for attempt in range(5):
            r = http("POST", f"{self.base}/api/{API_VERSION}/graphql.json", self.headers,
                     {"query": query, "variables": variables}, retry=not query.startswith("mutation"))
            errors = r.get("errors") or []
            throttled = isinstance(errors, list) and any(
                (e.get("extensions") or {}).get("code") == "THROTTLED" for e in errors)
            if not throttled:
                break
            time.sleep(2 ** (attempt + 1))  # a throttled request was never executed
        if errors:
            raise ApiError(f"Shopify: {json.dumps(errors)[:300]}")
        for payload in r["data"].values():
            if isinstance(payload, dict) and payload.get("userErrors"):
                raise ApiError("Shopify: " + "; ".join(e["message"] for e in payload["userErrors"])[:300])
        return r["data"]

    def pages(self, query, field):
        after = None
        while True:
            page = self.gql(query, after=after)[field]
            yield from page["nodes"]
            if not page["pageInfo"]["hasNextPage"]:
                return
            after = page["pageInfo"]["endCursor"]

    def tag(self, order, add=(), remove=()):
        if add:
            self.gql(TAGS_ADD, id=order["id"], tags=list(add))
        if remove:
            self.gql(TAGS_REMOVE, id=order["id"], tags=list(remove))


class CJ:
    BASE = "https://developers.cjdropshipping.com/api2.0/v1/"

    def __init__(self, api_key):
        self.headers = {}
        self.headers = {"CJ-Access-Token": self.call(
            "POST", "authentication/getAccessToken", {"apiKey": api_key})["accessToken"]}

    def call(self, method, path, body=None, retry=True, **query):
        url = self.BASE + path + ("?" + urllib.parse.urlencode(query) if query else "")
        for attempt in range(4):
            time.sleep(1.1 if attempt == 0 else 5 * attempt)  # CJ's basic tier allows one request per second
            r = http(method, url, self.headers, body, retry)
            if r.get("code") in (0, 200) and r.get("result", r.get("success")) is True:
                return r["data"]
            busy = r.get("code") in CJ_BUSY
            if not (busy and retry):
                break
        raise (ApiError if busy else Refused)(f"CJ {path}: {r.get('code')} {str(r.get('message'))[:200]}")

    def balance(self):
        return Decimal(str(self.call("GET", "shopping/pay/getBalance")["amount"]))

    def variant(self, vid, country):
        """(USD price, stock in that country)"""
        v = self.call("GET", "product/variant/queryByVid", vid=vid, features="enable_inventory")
        price = Decimal(str(v["variantSellPrice"]))
        if price <= 0 or v.get("inventories") is None:
            raise ApiError(f"CJ returned no price or stock for variant {vid}")
        return price, sum(int(i["totalInventory"]) for i in v["inventories"] if i["countryCode"] == country)

    def freight(self, items, origin, dest, max_days):
        """Cheapest (name, USD price) that arrives within max_days, or None."""
        rows = self.call("POST", "logistic/freightCalculate", {
            "startCountryCode": origin, "endCountryCode": dest,
            "products": [{"vid": v, "quantity": q} for v, q in items.items()]})
        ok = [(max(Decimal(str(r["logisticPrice"])), Decimal(str(r.get("totalPostageFee") or 0))), r["logisticName"])
              for r in rows or [] if int(str(r["logisticAging"]).split("-")[-1]) <= max_days]
        return min(ok)[::-1] if ok else None

    def create_order(self, number, address, items, logistic, origin, sandbox):
        """Create without paying. CJ returns the existing order if this number was already used."""
        r = self.call("POST", "shopping/order/createOrderV2", {
            "orderNumber": number, "payType": 3, "isSandbox": int(sandbox),
            "logisticName": logistic, "fromCountryCode": origin,
            "shippingCustomerName": address["name"], "shippingPhone": address["phone"],
            "shippingAddress": address["address1"], "shippingAddress2": address["address2"] or "",
            "shippingCity": address["city"], "shippingProvince": address["province"] or "",
            "shippingZip": address["zip"], "shippingCountry": address["country"],
            "shippingCountryCode": address["countryCodeV2"],
            "products": [{"vid": v, "quantity": q} for v, q in items.items()]})
        if r.get("logisticsMiss") is True or not r.get("orderId"):
            raise Hold(f"CJ created {number} without a shipping method or id. Finish it in CJ")
        return str(r["orderId"])

    def order(self, order_id):
        return self.call("GET", "shopping/order/getOrderDetail", orderId=order_id)

    def add_to_cart(self, order_id):
        r = self.call("POST", "shopping/order/addCart", {"cjOrderIdList": [order_id]})
        if order_id not in (r.get("addSuccessOrders") or []):
            raise Hold("CJ blocked the order: " + reasons(r))

    def confirm(self, order_id):
        r = self.call("POST", "shopping/order/addCartConfirm", {"cjOrderIdList": [order_id]})
        if r.get("result") != 0 or not r.get("shipmentsId"):
            raise Hold("CJ blocked the order: " + reasons(r))
        return r["shipmentsId"]

    def bill(self, shipment_id):
        """(payment id, exact USD amount that paying it will charge)"""
        for _ in range(3):  # results 5 and 9 mean "recalculated, ask again"
            r = self.call("POST", "shopping/order/saveGenerateParentOrder", {"shipmentOrderId": shipment_id})
            if r.get("result") == 0 and r.get("payId"):
                return r["payId"], Decimal(str(r["orderMoney"]))
            if r.get("result") not in (0, 5, 9):
                break
        raise Hold("CJ blocked the payment: " + reasons(r))

    def pay(self, shipment_id, pay_id):
        self.call("POST", "shopping/pay/payBalanceV2", {"shipmentOrderId": shipment_id, "payId": pay_id}, retry=False)

    def product(self, pid):
        return self.call("GET", "product/query", pid=pid)

    def search(self, **filters):
        r = self.call("GET", "product/listV2", size=100, **filters)
        return [p for block in r.get("content") or [] for p in block.get("productList") or []]

    def rating(self, pid):
        """(average score, number of reviews) from the first 50 reviews"""
        r = self.call("GET", "product/productComments", pid=pid, pageSize=50)
        scores = [int(x["score"]) for x in (r or {}).get("list") or [] if x.get("score")]
        return (sum(scores) / len(scores) if scores else 0), len(scores)


def reasons(r):
    tips = [x.get("completeTip") or x.get("simpleTip") or "" for o in r.get("interceptOrders") or []
            for x in o.get("interceptReason") or []]
    return "; ".join(tips)[:300] or f"result {r.get('result')}, no reason given"


def config(env):
    c = {
        "mode": env.get("MODE") or "practice",
        "margin": Decimal(env.get("MIN_MARGIN") or "0.15"),
        "max_cost": Decimal(env.get("MAX_ORDER_COST") or "100"),
        "markup": Decimal(env.get("MARKUP") or "2"),
        "rate": Decimal(env.get("USD_RATE") or "1"),  # shop currency units per 1 USD
        "origin": env.get("SHIP_FROM") or "CN",
        "dest": env.get("SHIP_TO") or "US",  # only used to estimate shipping when pricing
        "max_days": int(env.get("MAX_SHIP_DAYS") or "20"),
        "niche": [w.strip() for w in (env.get("NICHE") or "").split(",") if w.strip()],
        "picks": int(env.get("PICKS") or "3"),
    }
    if c["mode"] not in ("practice", "sandbox", "live"):
        raise SystemExit("Bad settings: MODE must be practice, sandbox or live")
    if not (0 <= c["margin"] < 1 and c["rate"] > 0 and c["markup"] * (1 - c["margin"]) >= 1):
        raise SystemExit("Bad settings: MIN_MARGIN must be 0-1, USD_RATE above 0, MARKUP at least 1/(1-MIN_MARGIN)")
    return c


def retail(landed_usd, c):
    """Selling price in shop currency: landed cost x markup, rounded up to .99."""
    return (landed_usd * c["markup"] * c["rate"] + Decimal("0.01")).to_integral_value(ROUND_CEILING) - Decimal("0.01")


def money(price_set):
    return Decimal(price_set["shopMoney"]["amount"])


def cj_lines(fulfillment_order):
    return [l for l in fulfillment_order["lineItems"]["nodes"]
            if (l["sku"] or "").startswith(SKU) and l["remainingQuantity"] > 0]


def check_money(order, cost, c):
    """Hold the order unless paying `cost` USD for it is within the limits and still profitable."""
    other = sum(money(l["lineItem"]["discountedUnitPriceAfterAllDiscountsSet"]) * l["totalQuantity"]
                for fo in order["fulfillmentOrders"]["nodes"] for l in fo["lineItems"]["nodes"]
                if not (l["sku"] or "").startswith(SKU))
    revenue = (money(order["currentTotalPriceSet"]) - money(order["currentTotalTaxSet"]) - other) / c["rate"]
    if cost > c["max_cost"]:
        raise Hold(f"cost ${cost:.2f} is over MAX_ORDER_COST")
    if revenue - cost < revenue * c["margin"]:
        raise Hold(f"margin too low: customer paid ${revenue:.2f}, cost is ${cost:.2f}")


def quote(cj, order, c):
    """Decide whether an order is safe to buy. Returns (items, shipping method, USD cost)."""
    risk = order["risk"]["recommendation"]
    if risk in ("CANCEL", "INVESTIGATE"):
        raise Hold(f"Shopify fraud check says {risk}")
    address = order["shippingAddress"] or {}
    missing = [f for f in ("name", "address1", "city", "zip", "countryCodeV2", "phone") if not address.get(f)]
    if missing:
        raise Hold("shipping address is missing " + ", ".join(missing))
    items, cost = {}, Decimal(0)
    for fo in order["fulfillmentOrders"]["nodes"]:
        for line in cj_lines(fo):
            vid = line["sku"][len(SKU):]
            items[vid] = items.get(vid, 0) + line["remainingQuantity"]
    for vid, quantity in items.items():
        price, stock = cj.variant(vid, c["origin"])
        if stock < quantity:
            raise Hold(f"supplier is out of stock for variant {vid}")
        cost += price * quantity
    freight = cj.freight(items, c["origin"], address["countryCodeV2"], c["max_days"])
    if not freight:
        raise Hold(f"no shipping method within {c['max_days']} days")
    cost += freight[1]
    check_money(order, cost, c)
    return items, freight[0], cost


def enough(shop, order, cost, balance, c, alerts):
    if c["mode"] == "sandbox" or balance >= cost:
        return True
    if LOW not in order["tags"]:  # alert once, but keep retrying until topped up
        if c["mode"] == "live":
            shop.tag(order, [LOW])
        alerts.append(f"{order['name']}: CJ balance ${balance:.2f} is below ${cost:.2f}. Top up; it retries by itself.")
    return False


def buy(shop, cj, order, cj_id, detail, c, balance, alerts):
    """Take a created CJ order through to paid, from whatever step it is at. Returns USD spent."""
    if c["mode"] == "sandbox" and detail.get("isSandbox") != 1:
        raise Hold("this is a real CJ order, so sandbox mode will not touch it")
    status, shipment = detail["orderStatus"], detail.get("cjOrderId")
    if status == "CREATED":
        cj.add_to_cart(cj_id)
        status = "IN_CART"
    if status == "IN_CART":
        shipment = cj.confirm(cj_id)
    pay_id, amount = cj.bill(shipment)
    check_money(order, amount, c)
    if not enough(shop, order, amount, balance, c, alerts):
        return Decimal(0)
    # If this times out, the next run reads the status from CJ first, so it never pays twice.
    cj.pay(shipment, pay_id)
    print(f"{order['name']}: ordered and paid ${amount:.2f}{' (sandbox)' if c['mode'] == 'sandbox' else ''}")
    if LOW in order["tags"]:
        shop.tag(order, remove=[LOW])
    return amount


def send_tracking(shop, order, detail):
    """Copy the tracking number to Shopify, which emails the customer."""
    tracking = {"number": detail["trackNumber"], "company": detail.get("trackingProvider") or detail.get("logisticName")}
    if detail.get("trackingUrl"):
        tracking["url"] = detail["trackingUrl"]
    for fo in order["fulfillmentOrders"]["nodes"]:
        if cj_lines(fo):
            shop.gql(FULFILL, f={"notifyCustomer": True, "trackingInfo": tracking, "lineItemsByFulfillmentOrder": [{
                "fulfillmentOrderId": fo["id"], "fulfillmentOrderLineItems": [
                    {"id": l["id"], "quantity": l["remainingQuantity"]} for l in cj_lines(fo)]}]})
    print(f"{order['name']}: tracking sent")


def handle(shop, cj, order, c, balance, alerts):
    """Move one order forward as far as it can go. Returns USD spent."""
    fos = order["fulfillmentOrders"]
    if fos["pageInfo"]["hasNextPage"] or any(fo["lineItems"]["pageInfo"]["hasNextPage"] for fo in fos["nodes"]):
        raise Hold("order is too large to handle automatically")
    ours = [fo for fo in fos["nodes"] if cj_lines(fo)]
    if order["cancelledAt"] or not ours or any(fo["status"] not in ("OPEN", "IN_PROGRESS") for fo in ours):
        return Decimal(0)  # cancelled, nothing left to ship, or Shopify itself has it on hold
    paid = order["displayFinancialStatus"] == "PAID"
    cj_id = next((t[len(PLACED):] for t in order["tags"] if t.startswith(PLACED)), None)

    if not cj_id:
        if not paid or any(a["riskLevel"] == "PENDING" for a in order["risk"]["assessments"]):
            return Decimal(0)
        items, logistic, cost = quote(cj, order, c)
        if not enough(shop, order, cost, balance, c, alerts):
            return Decimal(0)
        if c["mode"] == "practice":
            print(f"[practice] {order['name']}: would order for ${cost:.2f} via {logistic}")
            return Decimal(0)
        number = "shopify-" + order["id"].rsplit("/", 1)[-1]
        cj_id = cj.create_order(number, order["shippingAddress"], items, logistic, c["origin"], c["mode"] == "sandbox")
        shop.tag(order, [PLACED + cj_id])

    detail = cj.order(cj_id)
    if detail["orderStatus"] in ("CANCELLED", "TRASH"):
        raise Hold("the CJ order was cancelled")
    if c["mode"] == "practice":
        return Decimal(0)
    if detail["orderStatus"] in ("CREATED", "IN_CART", "UNPAID"):
        if not paid:
            raise Hold(f"customer payment is now {order['displayFinancialStatus']}, so CJ was not paid")
        return buy(shop, cj, order, cj_id, detail, c, balance, alerts)
    if detail.get("trackNumber"):
        send_tracking(shop, order, detail)
    return Decimal(0)


def run_orders(shop, cj, c):
    alerts, balance = [], cj.balance()
    for summary in list(shop.pages(ORDERS, "orders")):
        placed = any(t.startswith(PLACED) for t in summary["tags"])
        if (HOLD in summary["tags"] or summary["test"] != (c["mode"] == "sandbox")
                or not (placed or summary["displayFinancialStatus"] == "PAID")):
            continue
        try:
            order = shop.gql(ORDER, id=summary["id"])["order"]
            try:
                balance -= handle(shop, cj, order, c, balance, alerts)
            except (Hold, Refused) as why:
                alerts.append(f"{order['name']} on hold: {why}")
                if c["mode"] != "practice":
                    shop.tag(order, [HOLD])
        except Exception as e:  # one bad order must not stop the others
            alerts.append(f"{summary['name']}: {type(e).__name__}: {e}")
    return alerts


def run_sync(shop, cj, c):
    # shortcut: about 3s per variant, use CJ's per-product lookup past ~1000 variants
    alerts, live = [], c["mode"] == "live"
    for v in list(shop.pages(VARIANTS, "productVariants")):
        if not v["sku"].startswith(SKU):
            continue
        name = f"{v['product']['title']} ({v['sku']})"
        try:
            vid = v["sku"][len(SKU):]
            levels = v["inventoryItem"]["inventoryLevels"]["nodes"]
            cost, stock = cj.variant(vid, c["origin"])
            if not (v["inventoryItem"]["tracked"] and levels):
                alerts.append(f"{name}: turn on 'Track quantity' in Shopify")
            else:
                now = levels[0]["quantities"][0]["quantity"]
                if stock != now:
                    print(f"{'' if live else '[practice] '}{name}: stock {now} -> {stock}")
                    if live:
                        shop.gql(SET_STOCK, key=str(uuid.uuid4()), input={
                            "name": "available", "reason": "correction", "quantities": [{
                                "inventoryItemId": v["inventoryItem"]["id"], "locationId": levels[0]["location"]["id"],
                                "quantity": stock, "changeFromQuantity": now}]})
            freight = cj.freight({vid: 1}, c["origin"], c["dest"], c["max_days"])
            if not freight:
                alerts.append(f"{name}: no shipping to {c['dest']} within {c['max_days']} days")
                continue
            landed, price = cost + freight[1], Decimal(v["price"])
            if price * (1 - c["margin"]) < landed * c["rate"]:
                new = retail(landed, c)
                print(f"{'' if live else '[practice] '}{name}: price {price} -> {new}")
                if live:
                    shop.gql(SET_PRICE, productId=v["product"]["id"], variants=[{"id": v["id"], "price": str(new)}])
        except Exception as e:
            alerts.append(f"{name}: {type(e).__name__}: {e}")
    return alerts


def heat(p, now):
    """How fast other sellers are adding this product. Favours rising products over old, saturated ones."""
    age_days = max(0, now - (p.get("createAt") or 0) / 1000) / 86400
    return (p.get("listedNum") or 0) / (age_days + 30)


def run_pick(shop, cj, c):
    """Find products other sellers are adding fast, that also ship in time, sell at a healthy price and review well."""
    have = {t[len("cj-pid:"):] for p in shop.pages(PRODUCTS, "products") for t in p["tags"] if t.startswith("cj-pid:")}
    filters = {"countryCode": c["origin"], "startWarehouseInventory": 100, "orderBy": 1, "sort": "desc"}
    searches = [{"keyWord": word} for word in c["niche"]] or [{"productFlag": 0, "page": n} for n in (1, 2, 3)]
    found = {p["id"]: p for s in searches for p in cj.search(**filters, **s)}
    now = time.time()
    ranked = sorted((p for p in found.values() if p["id"] not in have and p.get("nameEn") and not BLOCKED.search(p["nameEn"])
                     and not p.get("customization") and not p.get("isPersonalized")),
                    key=lambda p: heat(p, now), reverse=True)
    print(f"{len(found)} products found, {len(ranked)} worth checking")
    picked, categories = [], set()
    for p in ranked[:40]:
        if len(picked) == c["picks"]:
            break
        if p.get("categoryId") in categories:
            continue  # one per category, otherwise every pick is the same gadget
        try:
            score, reviews = cj.rating(p["id"])
            if reviews >= 3 and score < 4:
                print(f"passed on {p['nameEn']}: rated {score:.1f}/5")
                continue
            detail = cj.product(p["id"])
            if not 1 <= len(detail["variants"]) <= 50:
                continue
            first = detail["variants"][0]
            freight = cj.freight({first["vid"]: 1}, c["origin"], c["dest"], c["max_days"])
            if not freight:
                continue
            price = retail(Decimal(str(first["variantSellPrice"])) + freight[1], c) / c["rate"]
            if not PICK_PRICE[0] <= price <= PICK_PRICE[1]:
                continue
            import_product(shop, cj, c, detail)
        except Exception as e:  # one odd listing must not stop the search
            print(f"skipped {p['nameEn']}: {type(e).__name__}: {e}")
            continue
        picked.append(p)
        categories.add(p.get("categoryId"))
        rated = f"rated {score:.1f}/5 by {reviews}" if reviews else "no reviews yet"
        print(f"PICK: {p['nameEn']} - {p.get('listedNum') or 0} sellers list it, {rated}, sells for about ${price:.2f}")
    if not picked:
        return ["no product passed every check this time. Try other NICHE words"]
    return [f"{len(picked)} new picks are waiting as drafts in Shopify. Set the ones you like to Active, archive the rest"]


def run_import(shop, cj, c, pid):
    import_product(shop, cj, c, cj.product(pid))
    return []


def import_product(shop, cj, c, p):
    location = shop.gql(LOCATION)["locations"]["nodes"][0]["id"]
    variants, names = [], set()
    for v in p["variants"]:
        freight = cj.freight({v["vid"]: 1}, c["origin"], c["dest"], c["max_days"])
        if not freight:
            print(f"skipped {v['vid']}: no shipping to {c['dest']} within {c['max_days']} days")
            continue
        price, stock = cj.variant(v["vid"], c["origin"])
        landed = price + freight[1]
        name = v.get("variantKey") or "Default"
        if name in names:
            name = f"{name} {v['vid']}"
        names.add(name)
        variants.append({
            "optionValues": [{"optionName": "Style", "name": name}], "sku": SKU + str(v["vid"]),
            "price": str(retail(landed, c)), "inventoryPolicy": "DENY",
            "inventoryItem": {"tracked": True, "cost": str((landed * c["rate"]).quantize(Decimal("0.01")))},
            "inventoryQuantities": [{"locationId": location, "name": "available",
                                     "quantity": stock}]})
    if not variants:
        raise ApiError("no variant of this product can be shipped within your limits")
    images = p.get("productImageSet") or []
    product = shop.gql(PRODUCT_SET, input={
        "title": p["productNameEn"], "descriptionHtml": p.get("description") or "", "status": "DRAFT",
        "tags": ["cj-bot", f"cj-pid:{p['pid']}"],
        "files": [{"originalSource": u, "contentType": "IMAGE"} for u in images],
        "productOptions": [{"name": "Style", "values": [{"name": v["optionValues"][0]["name"]} for v in variants]}],
        "variants": variants})["productSet"]["product"]
    print(f"Draft created: {product['title']} ({len(variants)} variants). Review it in Shopify, then set it to Active.")


def main(argv, env):
    if argv not in (["orders"], ["sync"], ["pick"]) and not (len(argv) == 2 and argv[0] == "import"):
        raise SystemExit(__doc__)
    missing = [k for k in ("SHOPIFY_STORE", "SHOPIFY_CLIENT_ID", "SHOPIFY_CLIENT_SECRET", "CJ_API_KEY") if not env.get(k)]
    if missing:
        raise SystemExit("Missing settings: " + ", ".join(missing))
    c = config(env)
    shop = Shopify(env["SHOPIFY_STORE"], env["SHOPIFY_CLIENT_ID"], env["SHOPIFY_CLIENT_SECRET"])
    if shop.gql(CURRENCY)["shop"]["currencyCode"] != "USD" and not env.get("USD_RATE"):
        raise SystemExit("Your store is not in USD: set USD_RATE (how much of your currency equals 1 USD)")
    cj = CJ(env["CJ_API_KEY"])
    alerts = {"orders": run_orders, "sync": run_sync, "pick": run_pick, "import": run_import}[argv[0]](shop, cj, c, *argv[1:])
    for a in alerts:
        print("NEEDS YOU:", a)
    return 1 if alerts else 0  # a failed run is what makes GitHub email you


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv[1:], os.environ))
    except ApiError as e:
        sys.exit(f"NEEDS YOU: {e}")
