import { createHmac } from "node:crypto";

// Usage: node --env-file=.env.local scripts/fake-webhook.mjs <razorpay_order_id> <amount_in_paise>
const [orderId, amount] = process.argv.slice(2);

const body = JSON.stringify({
  event: "payment.captured",
  payload: {
    payment: {
      entity: {
        id: "pay_FAKE" + Date.now(),
        order_id: orderId,
        amount: Number(amount),
        currency: "INR",
        status: "captured",
      },
    },
  },
});

const signature = createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
  .update(body)
  .digest("hex");

const res = await fetch("http://localhost:3000/api/razorpay/webhook", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    "x-razorpay-signature": process.env.FAKE_BAD_SIGNATURE
      ? "wrong"
      : signature,
  },
  body,
});

console.log(res.status, await res.text());
