# How Managed Payments works

Learn how to use Managed Payments to sell digital products globally.

Use Managed Payments with [Stripe Checkout](https://docs.stripe.com/payments/checkout/how-checkout-works.md) or [Payment Links](https://docs.stripe.com/payment-links.md) to sell digital products such as SaaS, software, and digital content or downloads, without operating local business entities in each country where you sell your products.

Managed Payments is the Stripe merchant of record solution that handles the following for you:

|  |
|  |
| **Sales tax, VAT and GST compliance**      | Managed Payments handles [indirect tax compliance](https://docs.stripe.com/payments/managed-payments/tax-coverage.md) on sales to customers in more than 80 countries. It calculates and collects tax based on product classification and customer location, then files and remits payments to the relevant tax authorities. For transactions in countries where Managed Payments doesn’t handle indirect tax compliance, you remain responsible for compliance. You can use [Stripe Tax](https://docs.stripe.com/tax.md) to calculate tax for those transactions at no additional charge. |
| **Checkout optimisations**                 | Managed Payments checkout pages use [Link](https://docs.stripe.com/payments/link.md) for the transaction, which allows your customers to reuse their saved payment details. [Adaptive Pricing](https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing.md) is enabled by default, so customers can pay in their local currency and with their preferred [local payment method](https://docs.stripe.com/payments/managed-payments/how-it-works.md#payment-method-availability).                                                                                        |
| **Transaction-related emails**             | Stripe automatically sends receipts, invoices, refunds and certain subscription-related emails directly to customers from Link.                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **Customer order and transaction support** | Customers can manage orders through [Link](https://app.link.com). Link also handles transaction-level support and might contact you when needed. You retain full visibility and control for product-level support. You can issue refunds and update subscriptions in the Dashboard or with the API.                                                                                                                                                                                                                                                                                        |
| **Fraud prevention**                       | Stripe uses AI and real-time monitoring to [manage fraud](https://docs.stripe.com/radar.md). No action is needed from you because Stripe configures the rules and maintains blocklists.                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Dispute management**                     | Stripe automatically submits evidence to respond to most disputes through [Smart Disputes](https://docs.stripe.com/disputes/smart-disputes.md). You can also submit evidence manually.                                                                                                                                                                                                                                                                                                                                                                                                     |

## Managed Payments customer flow

For Managed Payments transactions, customers interact with Link at checkout, on receipts, and for post-purchase support. The customer sees Link as the merchant of record, and sees purchases as *[Sold through Link](https://support.link.com/topics/sold-through-link)*.

### The customer checks out

Stripe uses [Adaptive Pricing](https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing.md) to automatically convert prices into the customer’s local currency based on their location.

At checkout, customers can pay with [cards](https://docs.stripe.com/payments/cards.md), [Apple Pay](https://docs.stripe.com/apple-pay.md), [Google Pay](https://docs.stripe.com/google-pay.md), or [Link](https://support.link.com/questions/what-is-link), and select *local payment methods* (Payment methods used in specific countries or regions, such as bank transfers, vouchers, and digital wallets. Examples include Pix (Brazil, bank transfers), Konbini (Japan, vouchers), and WeChat Pay (China, digital wallet)). Customers can use an existing Link account, create a new one during checkout, or check out as a guest.

The checkout page footer displays standardised payment terms. You can add a custom terms of service and privacy policy in your [Checkout settings](https://dashboard.stripe.com/settings/checkout).
![A checkout page using Managed Payments](https://b.stripecdn.com/docs-statics-srv/assets/checkout-session.b964acf452ecb2f0f0555ab9c92c810f.png)

When the payment completes, Stripe withholds the indirect taxes (sales tax, VAT and GST) when applicable.

### After the payment

Stripe always sends receipts, invoices and any refund or credit note notifications directly to the customer after payment. PDF versions of receipts and invoices are always attached.

These emails are sent from Link. Your [receipt settings](https://dashboard.stripe.com/settings/emails) in the Dashboard don’t affect these emails.

### Subscription-related email notifications

Stripe always sends certain subscription-related emails to customers from Link, including:

- A trial start email that confirms the subscription.
- A trial ending reminder. Stripe sends this in addition to the trial start email for all trials longer than 7 days. The Dashboard setting for trial ending emails doesn’t apply to these emails.

You can control emails for upcoming renewals, expired cards and failed payments in the [subscriptions and email settings](https://dashboard.stripe.com/settings/billing/subscriptions) in the Dashboard.

If you enable **Upcoming renewals**, Stripe sends an email before every subscription renewal.

If you disable this setting, Stripe still sends an upcoming renewal email as follows:

- Before the subscription’s 6-month and 12-month anniversary to customers in Australia and the United Kingdom
- Before the subscription’s 12-month anniversary or as required by local law for customers in all other countries
- 30 days before the next renewal date (or as required by local law) for subscriptions that renew monthly or less frequently (for example, annually)
- 7 days before the next renewal date for subscriptions that renew less frequently than monthly

### Statement descriptor

The customer’s statement displays `LINK.COM* [Your statement descriptor]`, as defined by the [statement descriptor logic](https://docs.stripe.com/get-started/account/statement-descriptors.md).

### Manage orders

When you use Managed Payments, your customers automatically have access to the [Link website](https://link.com) to manage the following for their orders:

- View order history
- Cancel or update subscriptions
- Update payment methods
- Update billing address

Customers that check out as a guest receive a prompt to create a Link account to access these order management tools.

You can also offer additional subscription management from your own website using the Customer Portal or your own solution.

### Transaction support

Stripe handles payment and subscription-related support requests through [Link support](https://support.link.com/topics/sold-through-link). Stripe might contact you if we need product-specific input from you. If you don’t respond within 48 hours, Stripe might issue a refund without your approval. You can still respond directly to customers, issue [refunds](https://docs.stripe.com/refunds.md), update subscriptions and handle product-related issues yourself.

> Make sure your support email address is accurate and up-to-date in your [Dashboard settings](https://dashboard.stripe.com/settings/business-details). Stripe uses this email address for all customer support escalations.

### Handle refunds

Your customers can contact [Link support](https://support.link.com/topics/sold-through-link) to request refunds. Stripe can issue refunds within 60 days of the original transaction in certain cases.

When you or Stripe refund a transaction, the refund includes any sales tax the customer paid. Although the customer is refunded the full amount, Stripe is required to retain and remit the original sales tax amount on refunded transactions in certain jurisdictions. As a result, in these jurisdictions, your account balance will be reduced by the amount that corresponds to the original sales tax amount.

## Payment method availability

Managed Payments supports the payment methods listed below. Some payment methods require local currency presentment before they appear at checkout.

Learn how to [configure payment method settings](https://support.stripe.com/questions/payment-method-configurations-for-managed-payments) for Managed Payments.

| Payment method                                                                                                                                                                                                                         | Supported buyer countries | Supports one-time payments | Supports recurring payments | Requires local currency presentment | Supports [Adaptive Pricing](https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing.md)1 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | -------------------------- | --------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [Cards](https://docs.stripe.com/payments.md)                                                                                                                                                                                           | Global                    | ✓ Supported                | ✓ Supported                 | - Unsupported                       | ✓ Supported                                                                                                   |
| [Apple Pay](https://docs.stripe.com/apple-pay.md)                                                                                                                                                                                      | Global                    | ✓ Supported                | ✓ Supported                 | - Unsupported                       | ✓ Supported                                                                                                   |
| [Google Pay](https://docs.stripe.com/google-pay.md)                                                                                                                                                                                    | Global                    | ✓ Supported                | ✓ Supported                 | - Unsupported                       | ✓ Supported                                                                                                   |
| [Link](https://docs.stripe.com/payments/link.md)                                                                                                                                                                                       | Global                    | ✓ Supported                | ✓ Supported                 | - Unsupported                       | ✓ Supported                                                                                                   |
| [Klarna](https://docs.stripe.com/payments/klarna.md)                                                                                                                                                                                   | Global                    | ✓ Supported 2              | - Unsupported               | ✓ Supported                         | - Unsupported                                                                                                 |
| [Cash App Pay](https://docs.stripe.com/payments/cash-app-pay.md)                                                                                                                                                                       | US                        | ✓ Supported                | ✓ Supported                 | ✓ Supported                         | - Unsupported                                                                                                 |
| [Cash App Afterpay](https://docs.stripe.com/payments/afterpay-clearpay.md)                                                                                                                                                             | US                        | ✓ Supported                | - Unsupported               | ✓ Supported                         | - Unsupported                                                                                                 |
| [Korean cards](https://docs.stripe.com/payments/kr-card/accept-a-payment.md), [Kakao Pay](https://docs.stripe.com/payments/kakao-pay/accept-a-payment.md), [Naver Pay](https://docs.stripe.com/payments/naver-pay/accept-a-payment.md) | South Korea               | ✓ Supported                | ✓ Supported                 | ✓ Supported                         | ✓ Supported                                                                                                   |
| [Samsung Pay](https://docs.stripe.com/payments/samsung-pay/accept-a-payment.md), [PAYCO](https://docs.stripe.com/payments/payco/accept-a-payment.md)                                                                                   | South Korea               | ✓ Supported                | - Unsupported               | ✓ Supported                         | ✓ Supported                                                                                                   |
| [UPI](https://docs.stripe.com/payments/upi.md)                                                                                                                                                                                         | India                     | ✓ Supported                | ✓ Supported                 | ✓ Supported                         | - Unsupported                                                                                                 |
| [Pix](https://docs.stripe.com/payments/pix.md)                                                                                                                                                                                         | Brazil                    | ✓ Supported                | ✓ Supported 3               | ✓ Supported                         | - Unsupported                                                                                                 |
| [Bancontact](https://docs.stripe.com/payments/bancontact.md)                                                                                                                                                                           | Belgium                   | ✓ Supported                | ✓ Supported                 | ✓ Supported                         | ✓ Supported                                                                                                   |

1Adaptive Pricing is automatically available for one-time use Managed Payments and handles local currency conversion on your behalf. If Adaptive Pricing supports a payment method, you don’t need to handle local currency presentment for the payment method to display in your checkout.

2Klarna only supports one-time payments for Managed Payments. You can accept Klarna for recurring payments for checkout sessions that don’t use Managed Payments. Learn how to [set up future Klarna payments](https://docs.stripe.com/payments/klarna/set-up-future-payments.md).

3Pix doesn’t support daily subscriptions.

## Reports

You can view your Managed Payments transactions alongside your other transactions in the Dashboard, and filter them by transaction type. You can also access detailed records in the Dashboard or with the API.

## Handle data deletion requests

Customers can request deletion of their information for all Managed Payments transactions and the associated Link account.

If a customer requests deletion, Stripe:

- Cancels any subscriptions sold to them through Managed Payments.
- Deletes their data from any data objects (including objects in your Stripe account) that are used for, or generated from, Managed Payments transactions. This includes the [v2 Account](https://docs.stripe.com/api/v2/core/accounts.md), [Customer](https://docs.stripe.com/api/customers.md), [PaymentMethod](https://docs.stripe.com/api/payment_methods.md), [Invoice](https://docs.stripe.com/api/invoices.md), [PaymentIntent](https://docs.stripe.com/api/payment_intents.md), [Subscription](https://docs.stripe.com/api/subscriptions.md) and [Charge](https://docs.stripe.com/api/charges/object.md) objects.
- Sends you an email notification when the data deletion request is received.

## See also

- [Set up Managed Payments](https://docs.stripe.com/payments/managed-payments/set-up.md)
- [Update a Checkout integration](https://docs.stripe.com/payments/managed-payments/update-checkout.md)

# Build a Checkout integration with Managed Payments

Learn how to accept a payment using Managed Payments.

> #### Terms of service required
> 
> You must accept the [Managed Payments terms of service](https://stripe.com/legal/managed-payments) in the [Dashboard](https://dashboard.stripe.com/settings/managed-payments) before you can use Managed Payments.

Use Managed Payments to accept global payments for digital products. Managed Payments enables Stripe to act as the merchant of record on your behalf. To learn more, see [How Managed Payments works](https://docs.stripe.com/payments/managed-payments/how-it-works.md).

## Before you begin

- Make sure your products meet the [eligibility requirements](https://docs.stripe.com/payments/managed-payments/eligibility.md) for Managed Payments. To process a payment with Managed Payments, all of the products the customer is purchasing must be eligible.
- Activate Managed Payments in your [Dashboard](https://dashboard.stripe.com/settings/managed-payments).
- [Set up your development environment](https://docs.stripe.com/get-started/development-environment.md).
- Use a [preview API version](https://docs.stripe.com/sdks/versioning.md#public-preview-release-channel) of `2025-04-30.preview` or later for Checkout Session creation.

## Create products and prices

You can accept subscriptions and one-time payments:

#### Subscriptions

Stripe uses [Products](https://docs.stripe.com/api/products.md) to represent the different goods or services you’re selling. For example, if you have multiple subscription tiers, such as Basic and Premium, create a separate product for each tier.

[Prices](https://docs.stripe.com/api/prices.md) represent the amount you charge your customer for a product, and how frequently you charge them. A product can have multiple prices. For example, your Basic subscription could have two prices: 10 USD per month or 100 USD per year. You can also define different currency options for each price, such as 10 USD per month and 15 CAD per month.

Use either the Dashboard or the API to create products and prices for each of the products you sell:

#### Dashboard

### Create a new product and price

To create a new product and assign a price:

1. Navigate to the **Dashboard** > [Product catalogue](https://dashboard.stripe.com/test/products).
1. Click **Create product**.
1. Enter the **Product name**, **Description**, and select a **Product tax code**.
   - The tax code you select must be [eligible for Managed Payments](https://docs.stripe.com/payments/managed-payments/eligibility.md#eligible-tax-codes). Eligible tax codes are labelled `Eligible for Managed Payments`.
1. For the price, enter the **Amount** and the **Currency**.
1. Set the **Billing period** based on how frequently you’d like to charge your customer for this subscription.
1. Use the preview pane on the right to see how much tax customers will pay based on their location.
1. Click **Add product**.
1. Repeat these steps for every product you sell.

### Add a price to an existing product

To add another price to an existing product:

1. Open the [Product catalogue](https://dashboard.stripe.com/test/products).
1. Click the product you want to add a price to.
1. Click the `+` button in the **Pricing** section.
1. Configure the price as described above.
1. Click **Create price**.

#### API

### Create a new product and price

To create a new product and assign a price:

```curl
curl https://api.stripe.com/v1/products \
  -u "<<YOUR_SECRET_KEY>>:" \
  -d "name=Basic subscription" \
  -d "description=A basic subscription to our service" \
  -d tax_code={{TAX_CODE}} \
  -d "default_price_data[unit_amount]=1000" \
  -d "default_price_data[currency]=usd" \
  -d "default_price_data[recurring][interval]=month"
```

The tax code you use must be [eligible for Managed Payments](https://docs.stripe.com/payments/managed-payments/eligibility.md#product-eligibility).

Repeat this step for every product you sell.

### Add a price to an existing product

To add another price to an existing product:

```curl
curl https://api.stripe.com/v1/prices \
  -u "<<YOUR_SECRET_KEY>>:" \
  -d product={{BASIC_PRODUCT_ID}} \
  -d unit_amount=10000 \
  -d currency=usd \
  -d "recurring[interval]=year"
```

#### One-off payments

Stripe uses [Products](https://docs.stripe.com/api/products.md) to represent the different goods or services you’re selling. For example, if you sell e-books, create a separate product for each e-book.

[Prices](https://docs.stripe.com/api/prices.md) represent the amount you charge your customer for a product. A product can have multiple prices. You can also define different currency options for each price, such as 10 USD and 15 CAD.

Use either the Dashboard or the API to create products and prices for each of the products you sell:

#### Dashboard

### Create a new product and price

To create a new product and assign a price:

1. Navigate to the **Dashboard** > [Product catalogue](https://dashboard.stripe.com/test/products).
1. Click **Create product**.
1. Enter the **Product name**, **Description**, and select a **Product tax code**.
   - The tax code you select must be [eligible for Managed Payments](https://docs.stripe.com/payments/managed-payments/eligibility.md#product-eligibility). Eligible tax codes are labelled `Eligible for Managed Payments`.
1. For the price, enter the **Amount** and the **Currency**.
1. Use the preview pane on the right to see how much tax customers will pay based on their location.
1. Click **Add product**.
1. Repeat these steps for every product you sell.

### Add a price to an existing product

To add another price to an existing product:

1. Open the [Product catalogue](https://dashboard.stripe.com/test/products).
1. Click the product you want to add a price to.
1. Click the `+` button in the **Pricing** section.
1. Configure the price as described above.
1. Click **Create price**.

#### API

### Create a new product and price

To create a new product and assign a price:

```curl
curl https://api.stripe.com/v1/products \
  -u "<<YOUR_SECRET_KEY>>:" \
  --data-urlencode "name=Hamlet (e-book)" \
  -d "description=A Shakespearean tragedy" \
  -d tax_code={{TAX_CODE}} \
  -d "default_price_data[unit_amount]=1000" \
  -d "default_price_data[currency]=usd"
```

The tax code you use must be [eligible for Managed Payments](https://docs.stripe.com/payments/managed-payments/eligibility.md#product-eligibility).

Repeat this step for every product you sell.

### Add a price to an existing product

To add another price to an existing product:

```curl
curl https://api.stripe.com/v1/prices \
  -u "<<YOUR_SECRET_KEY>>:" \
  -d product={{PRODUCT_ID}} \
  -d unit_amount=1000 \
  -d currency=usd
```

## Build your checkout [Client-side]

[Stripe Checkout](https://docs.stripe.com/payments/checkout.md) allows you to accept payments from your customers through a Stripe-hosted payment page. You’re responsible for redirecting your customer to the payment page, and Stripe redirects your customer back to your site once the payment is complete. To learn more, see [How Checkout works](https://docs.stripe.com/payments/checkout/how-checkout-works.md?payment-ui=stripe-hosted).

To build your checkout, you must add a checkout button and a success page to your site.

#### Subscriptions

### Add a checkout button

Add a checkout button to your website that calls an endpoint on your server. For example:

```html
<html>
  <head>
    <title>Subscribe to our cool new service</title>
  </head>
  <body>
    <!-- Use action="/create-checkout-session.php" if your server is PHP based. -->
    <form action="/create-checkout-session" method="POST">
      <button type="submit">Subscribe</button>
    </form>
  </body>
</html>
```

When your customer clicks this button, they’ll be redirected to the Stripe-hosted payment page.

### Add a success page

Next, create a success page for your customer to see after they successfully check out. Host this success page on your site. For example:

```html
<html>
  <head><title>Thanks for subscribing!</title></head>
  <body>
    <h1>Thanks for subscribing!</h1>
    <p>
      We appreciate your business!
      If you have any questions, please email us at
      <a href="mailto:orders@example.com">orders@example.com</a>.
    </p>
  </body>
</html>
```

Stripe redirects your customer to this page after they complete an authorised payment.

### Add a cancel page (optional)

You can also create a cancel page for your customer to see if they terminate the checkout process. For example:

```html
<html>
  <head>
    <title>Checkout canceled</title>
  </head>
  <body>
    <p>Not ready to subscribe yet? No problem, we'll be here when you are!</p>
  </body>
</html>
```

Stripe redirects your customer to this page if they click the back button on the payment page.

#### One-off payments

### Add a checkout button

Add a checkout button to your website that calls an endpoint on your server. For example:

```html
<html>
  <head>
    <title>Buy Hamlet</title>
  </head>
  <body>
    <!-- Use action="/create-checkout-session.php" if your server is PHP based. -->
    <form action="/create-checkout-session" method="POST">
      <button type="submit">Purchase</button>
    </form>
  </body>
</html>
```

When your customer clicks this button, they’ll be redirected to the Stripe-hosted payment page.

### Add a success page

Next, create a success page for your customer to see after they successfully check out. Host this success page on your site. For example:

```html
<html>
  <head><title>Thanks for purchasing!</title></head>
  <body>
    <h1>Thanks for purchasing!</h1>
    <p>
      We appreciate your business!
      If you have any questions, please email us at
      <a href="mailto:orders@example.com">orders@example.com</a>.
    </p>
  </body>
</html>
```

Stripe redirects your customer to this page after they complete an authorised payment.

### Add a cancel page (optional)

You can also create a cancel page for your customer to see if they terminate the checkout process. For example:

```html
<html>
  <head>
    <title>Checkout canceled</title>
  </head>
  <body>
    <p>Not ready to purchase yet? No problem, we'll be here when you are!</p>
  </body>
</html>
```

Stripe redirects your customer to this page if they click the back button on the payment page.

## Set up your server [Server-side]

Stripe uses [Checkout Sessions](https://docs.stripe.com/api/checkout/sessions.md) to represent what your customer sees when they’re redirected to the payment form. You can configure Checkout Sessions with options such as [line items](https://docs.stripe.com/api/checkout/sessions/create.md#create_checkout_session-line_items) to charge or currencies to accept.

### Create a Checkout Session

#### Subscriptions

Create a Checkout Session using one of the [prices you created](https://docs.stripe.com/payments/managed-payments/set-up.md#create-product) as a line item. Set the `mode` to `subscription`, and set the `success_url` to the URL of your success page. To enable Managed Payments, set `managed_payments[enabled]` to `true` and use a [Preview API version](https://docs.stripe.com/sdks/versioning.md#public-preview-release-channel).

```curl
curl https://api.stripe.com/v1/checkout/sessions \
  -u "<<YOUR_SECRET_KEY>>:" \
  -H "Stripe-Version: 2026-03-25.preview" \
  -d "line_items[0][price]={{PRICE_ID}}" \
  -d "line_items[0][quantity]=1" \
  -d "managed_payments[enabled]=true" \
  -d mode=subscription \
  --data-urlencode "success_url=https://localhost:4242/success"
```

#### One-off payments

Create a Checkout Session using one of the [prices you created](https://docs.stripe.com/payments/managed-payments/set-up.md#create-product) as a line item. Set the `mode` to `payment`, and set the `success_url` to the URLs of your success and cancel pages. To enable Managed Payments, set `managed_payments[enabled]` to `true` and use a [Preview API version](https://docs.stripe.com/sdks/versioning.md#public-preview-release-channel).

```curl
curl https://api.stripe.com/v1/checkout/sessions \
  -u "<<YOUR_SECRET_KEY>>:" \
  -H "Stripe-Version: 2026-03-25.preview" \
  -d "line_items[0][price]={{PRICE_ID}}" \
  -d "line_items[0][quantity]=1" \
  -d "managed_payments[enabled]=true" \
  -d mode=payment \
  --data-urlencode "success_url=https://localhost:4242/success"
```

### Create an endpoint

Add an endpoint to your server that creates a [Checkout Session](https://docs.stripe.com/api/checkout/sessions/create.md). The endpoint path must match the `action` attribute of [your checkout button](https://docs.stripe.com/payments/managed-payments/set-up.md#add-a-checkout-button).

After you create a Checkout Session, redirect your customer to the [URL](https://docs.stripe.com/api/checkout/sessions/object.md#checkout_session_object-url) returned in the response.

#### Item 1

#### Ruby

```ruby
# This example sets up an endpoint using the Sinatra framework.

require 'json'
require 'sinatra'
require 'stripe'

# Don't put any keys in code. See https://docs.stripe.com/keys-best-practices.
# Find your keys at https://dashboard.stripe.com/apikeys.
client = Stripe::StripeClient.new(
  '<<YOUR_SECRET_KEY>>',
  stripe_version: '2026-03-25.preview',
)

post '/create-checkout-session' dosession = client.v1.checkout.sessions.create({
    line_items: [{
      price: '{{PRICE_ID}}',
      quantity: 1
    }],
    mode: 'subscription',
    managed_payments: {enabled: true},
    success_url: 'http://localhost:4242/success'
  })

  redirect session.url, 303
end
```

#### Item 2

#### Ruby

```ruby
# This example sets up an endpoint using the Sinatra framework.

require 'json'
require 'sinatra'
require 'stripe'

# Don't put any keys in code. See https://docs.stripe.com/keys-best-practices.
# Find your keys at https://dashboard.stripe.com/apikeys.
client = Stripe::StripeClient.new(
  '<<YOUR_SECRET_KEY>>',
  stripe_version: '2026-03-25.preview',
)

post '/create-checkout-session' dosession = client.v1.checkout.sessions.create({
    line_items: [{
      price: '{{PRICE_ID}}',
      quantity: 1
    }],
    mode: 'payment',
    managed_payments: {enabled: true},
    success_url: 'http://localhost:4242/success'
  })

  redirect session.url, 303
end
```

### Test your endpoint

Confirm your endpoint is accessible by starting your web server (for example, `localhost:4242`) and running the following command:

```bash
curl -X POST -is "http://localhost:4242/create-checkout-session" -d ""
```

The response in your terminal looks like:

```bash
HTTP/1.1 303 See Other
Location: https://checkout.stripe.com/c/pay/cs_test_...
...
```

## Handle post-payment events

Stripe sends a [checkout.session.completed](https://docs.stripe.com/api/events/types.md#event_types-checkout.session.completed) event when a customer completes a Checkout Session payment. Use the [Dashboard webhook tool](https://dashboard.stripe.com/webhooks) or follow the [webhook guide](https://docs.stripe.com/webhooks/quickstart.md) to receive and handle these events.

Listen for these events instead of waiting for Stripe to redirect your customer to your success page. Avoid only using your success page to trigger post-checkout actions.

Set up your integration to listen for asynchronous events to properly handle [different types of payment methods](https://stripe.com/payments/payment-methods-guide) that might be delayed. To learn more, see [Fulfil orders for Checkout](https://docs.stripe.com/checkout/fulfillment.md).

Handle the following events when collecting payments with Checkout:

| Event                                                                                                                                        | Description                                                                                |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [checkout.session.completed](https://docs.stripe.com/api/events/types.md#event_types-checkout.session.completed)                             | Sent when a customer successfully completes a Checkout Session.                            |
| [checkout.session.async_payment_succeeded](https://docs.stripe.com/api/events/types.md#event_types-checkout.session.async_payment_succeeded) | Sent when a payment made with a delayed payment method, such as ACH direct debt, succeeds. |
| [checkout.session.async_payment_failed](https://docs.stripe.com/api/events/types.md#event_types-checkout.session.async_payment_failed)       | Sent when a payment made with a delayed payment method, such as ACH direct debt, fails.    |

## Testing

Test that your integration works correctly for your customers.

### Checkout

1. Start your server and go to your checkout page (for example, <http://localhost:4242/checkout.html> from [Build your checkout](https://docs.stripe.com/payments/managed-payments/set-up.md#build-your-checkout)).
1. Click the checkout button to be redirected to the Managed Payments checkout page.
1. On the checkout page, enter different billing addresses to see how Managed Payments calculates tax for customers in different locations.
1. To process the payment, enter your email address, phone number, and the test card number `4242 4242 4242 4242` with any CVC and an expiry date in the future.

For additional information, see [Testing](https://docs.stripe.com/testing.md).

### Payment details

#### Item 1

1. After you confirm the test payment, go to the **Dashboard** > [Transactions](https://dashboard.stripe.com/test/payments)
1. Click your test payment to view the payment details. This page shows the:
   - Product that was purchased
   - [Subscription](https://docs.stripe.com/api/subscriptions.md) that was created
   - [Invoice](https://docs.stripe.com/api/invoices.md) that was created
   - Amount of tax calculated and withheld through Managed Payments
   - Statement descriptor that displays on your customer’s statements

> #### Customer authorisation
> 
> When a customer purchases a subscription through Managed Payments, it only authorises their payment method to be charged by Managed Payments. Make sure you obtain the appropriate consent from your customer to charge this payment method for any transactions outside of Managed Payments.

#### Item 2

1. After you confirm the test payment, go to the **Dashboard** > [Transactions](https://dashboard.stripe.com/test/payments)
1. Click your test payment to view the payment details. This page shows the:
   - Product that was purchased
   - [Subscription](https://docs.stripe.com/api/subscriptions.md) that was created (if purchased)
   - [Invoice](https://docs.stripe.com/api/invoices.md) that was created
   - Amount of tax calculated and withheld through Managed Payments
   - Statement descriptor that displays on your customer’s statements

#### Preview the receipt

1. Under **Receipt history**, click **View receipt**.
1. Click **Send receipt** to preview the receipt email sent to your customer.

> In sandbox mode, you won’t receive receipt emails automatically after purchase but can manually send them using the instructions above.

### Link

[Link](https://docs.stripe.com/payments/link.md) acts as the merchant of record at checkout and provides subscription management and transaction support on the [Link website](https://link.com).

You can test how Link works during checkout by creating a Link account during an initial Checkout Session. After you create the Link account, attempt another session using the same email address. To authenticate, use the test passcode `000000`.

Test purchases won’t appear in the Link app. You can test the order management tools in the Link app by creating a Link account during a live mode Checkout Session.

## Optional: Configure the tax behaviour of your prices

The [tax_behavior](https://docs.stripe.com/tax/products-prices-tax-codes-tax-behavior.md#tax-behavior) of a price specifies whether tax is added on top of the price you set (`tax_behavior: exclusive`) or included already in the price (`tax_behavior: inclusive`).

Managed Payments uses the [tax behaviour specified on your price](https://docs.stripe.com/tax/products-prices-tax-codes-tax-behavior.md#set-tax-behavior-on-price). If you don’t specify the price’s tax behaviour, by default, Managed Payments adds tax on top of the price you set.

To change the default, go to the **Dashboard** > [Tax settings](https://dashboard.stripe.com/settings/tax) and update the **Include tax in prices** setting.

## See also

- [How Managed Payments works](https://docs.stripe.com/payments/managed-payments/how-it-works.md)
- [Update a Checkout integration](https://docs.stripe.com/payments/managed-payments/update-checkout.md)