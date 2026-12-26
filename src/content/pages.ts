import type { PageSlug } from "@/src/lib/site-pages";

// Placeholders {{name}}, {{phone}} and {{address}} are filled in when the page
// is shown. These are starter texts, not legal advice: read them and adapt
// them to each restaurant before going live.
export const PAGES: Record<PageSlug, { title: string; body: string }> = {
  about: {
    title: "About us",
    body: `## Our story
Welcome to {{name}}. Tell your customers who you are: when you started, what makes your food special, and what you care about.

## Find us
{{address}}
Phone: {{phone}}`,
  },

  terms: {
    title: "Terms and Conditions",
    body: `## Using this website
By placing an order or reservation on this website you agree to these terms. {{name}} may update them from time to time.

## Orders
- An order is confirmed only when we accept it. We may decline or cancel an order, for example if an item is unavailable or we are too busy. If we do and you have already paid online, we refund you in full.
- Prices and availability can change. The total shown at checkout, including any delivery fee, is what you pay.
- Please give us a correct name, phone number and delivery address. We may call you to confirm your order.

## Delivery, pickup and dine-in
- Delivery is available only within our delivery area. Delivery fees and minimum order amounts are shown before you pay.
- Delivery and preparation times are estimates, not guarantees.

## Payment
- You can pay in cash when you receive or collect your order, or pay online by UPI, card or netbanking through Razorpay. We never see or store your card details.

## Reservations
- A table reservation is a request until we confirm it. Please tell us if your plans change.

## Reviews
- You can review dishes you have ordered. We may hide reviews that are abusive or not genuine.

## Misuse
- We may stop taking orders or reservations from a phone number that is misused, for example repeated fake orders.

## Contact
Questions about these terms? Call {{phone}}.`,
  },

  privacy: {
    title: "Privacy Policy",
    body: `## What we collect
When you order or book with {{name}}, we collect your name and phone number and, for delivery, your address and location. We also keep your order and reservation history and any reviews you write. Only your first name is shown with a review.

## Why we collect it
- To prepare and deliver your order and to contact you about it.
- To confirm table reservations.
- To prevent misuse, such as fake orders.

## Who sees it
- Our staff see your order details so they can serve you.
- Online payments are processed by Razorpay. We do not see or store your card or UPI details.
- We do not sell your personal information.

## Cookies and storage
We store your cart in your browser and a cookie that remembers your phone number so you do not have to type it each time. Staff use a login cookie. We do not use advertising cookies.

## How long we keep it
We keep order records for as long as we need them for accounts and legal reasons. We may delete other information on request.

## Your choices
To ask us to correct or delete your information, call us on {{phone}}.`,
  },

  "refund-policy": {
    title: "Cancellation and Refund Policy",
    body: `## Cancelling an order
- You can cancel before we start preparing your food. Please call us on {{phone}} as soon as possible.
- Once the kitchen has started preparing your order, we cannot cancel it.

## Refunds for online payments
- If we reject or cancel your order, or a payment is taken but the order cannot be completed, we refund the full amount to the original payment method.
- We start refunds within 2 working days. They usually reach your account within 5 to 7 working days, depending on your bank.

## Problems with your order
- If an item is missing, wrong or not as it should be, contact us within 2 hours of receiving the order, ideally with a photo. We will replace the item or refund its price.

## Cash on delivery
- No money is taken in advance for cash orders, so there is nothing to refund if a cash order is cancelled.

## Contact
Call us on {{phone}}.`,
  },
};
