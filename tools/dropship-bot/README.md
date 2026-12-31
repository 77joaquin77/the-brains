# Dropship bot (Shopify + CJdropshipping)

Runs in the cloud on GitHub, so your computer can be off.

- **Every 30 minutes:** buys new paid orders from CJ with your CJ balance, and sends customers their tracking numbers.
- **Once a day:** copies CJ stock to Shopify, and raises a price if CJ's cost has eaten your margin. It never lowers prices.
- **Every Monday:** picks 3 promising products and adds them as drafts for you to approve.
- **When you ask:** imports a specific CJ product as a draft for you to review.

It does not advertise, answer customers or handle refunds.
If you refund or cancel after CJ has been paid, cancel it in CJ yourself.

## Setup

1. **Private repo.** Copy this folder's contents (including `.github`) into the top level of a new **private**
   GitHub repo. Run logs show your order numbers and costs, so do not use a public one.
2. **Shopify app.** In the [Dev Dashboard](https://dev.shopify.com/dashboard/): Create app, then create a version with
   these scopes: `write_orders, write_merchant_managed_fulfillment_orders, write_products, write_inventory, read_locations`.
   Release it and install it on your store. In the app's Settings > Access requests, request protected customer data
   access including name, address and phone. Copy the Client ID and Client secret from Settings.
3. **CJ.** Get an API key from your CJ account and add some balance.
4. **Shopify checkout.** Make the phone number required (Settings > Checkout). Couriers need it, and orders without one are held.
5. **GitHub repo** > Settings > Secrets and variables > Actions:
   - Secrets: `SHOPIFY_CLIENT_ID`, `SHOPIFY_CLIENT_SECRET`, `CJ_API_KEY`
   - Variables: `SHOPIFY_STORE` (like `my-store.myshopify.com`), plus any settings below

## How it picks products

It searches CJ's trending products (or your `NICHE` words) and ranks them by how fast other sellers are adding them,
so rising products beat old, saturated ones. It then drops anything that:

- is rated under 4/5 (when it has at least 3 reviews)
- cannot arrive within `MAX_SHIP_DAYS`, or would sell for less than $15 or more than $80
- names a well-known brand or a restricted type of product (`BLOCKED` in `bot.py`)
- is already in your store, or is in the same category as another pick from that run

These are good candidates, not guaranteed winners: CJ shares how many sellers list a product, not how many buyers buy it.
Only your own sales prove a winner. Before setting a pick to Active, check the photos and text for brand names or logos
the filter missed, and order a sample if you plan to advertise it. **Archive picks you don't want; if you delete them
the bot may pick them again.**

## Go live in three steps

Start runs from the repo's Actions tab > dropship-bot > Run workflow.

1. **Practice** (`MODE` not set): run `pick` (or `import` with a CJ product id), review the drafts, set the ones you like to Active.
   Run `orders` to see what it would do. Nothing is bought.
2. **Sandbox** (`MODE` = `sandbox`): turn on Shopify's payment test mode, place a test order, run `orders`.
   It goes through CJ with fake money. Only Shopify test orders are touched.
3. **Live** (`MODE` = `live`): the schedule switches on and real money is spent. Turn payment test mode off.

To stop everything, delete the `MODE` variable. To cap what can ever be spent, keep only that much in your CJ balance.

## Settings (all optional)

| Variable | Default | Meaning |
|---|---|---|
| `MIN_MARGIN` | `0.15` | Hold orders that leave less than 15% after product and shipping (payment fees and ads not counted) |
| `MAX_ORDER_COST` | `100` | Hold any order costing you more than this, in USD |
| `MARKUP` | `2` | Selling price = (product + shipping) x this |
| `USD_RATE` | `1` | How much of your store's currency equals 1 USD. Required if your store is not in USD |
| `NICHE` | empty | Words to search when picking, separated by commas, like `dog toy, pet bed`. Empty means anything trending |
| `PICKS` | `3` | Products to pick each week |
| `SHIP_FROM` | `CN` | CJ warehouse country |
| `SHIP_TO` | `US` | Country used to estimate shipping when setting prices |
| `MAX_SHIP_DAYS` | `20` | Ignore slower shipping methods |

## When it needs you

The run fails and GitHub emails you; the log line starts with `NEEDS YOU`. The order gets a `cj-hold` tag in Shopify
and is left alone. Fix the problem, then remove the tag to retry. Orders waiting for CJ balance retry by themselves.
Leave the `cj-id:...` tag in place: it links the Shopify order to the CJ order.

Products you added yourself work too: set the variant's SKU to `CJ-` followed by the CJ variant id.

## Tests

`python3 -m unittest` (Python 3.10+, nothing to install).
