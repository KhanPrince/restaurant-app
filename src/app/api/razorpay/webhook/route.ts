import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "@/src/lib/supabase-admin";

export const runtime = "nodejs";

type WebhookEvent = {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        currency?: string;
      };
    };
  };
};

function validSignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;

  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  // The signature covers the EXACT raw text, so read it as text first.
  const rawBody = await req.text();

  if (!validSignature(rawBody, req.headers.get("x-razorpay-signature"))) {
    return NextResponse.json({ error: "bad signature" }, { status: 400 });
  }

  let event: WebhookEvent;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }

  // We only act on captured payments; acknowledge everything else.
  if (event.event !== "payment.captured") {
    return NextResponse.json({ ignored: true });
  }

  const payment = event.payload?.payment?.entity;
  if (
    !payment ||
    typeof payment.id !== "string" ||
    typeof payment.order_id !== "string" ||
    typeof payment.amount !== "number"
  ) {
    return NextResponse.json({ error: "bad payload" }, { status: 400 });
  }

  const { data: order, error } = await supabaseAdmin
    .from("orders")
    .select("id, status, total, payment_status")
    .eq("razorpay_order_id", payment.order_id)
    .maybeSingle();

  // A 500 makes Razorpay retry later, which is what we want for DB trouble.
  if (error) {
    console.error(error);
    return NextResponse.json({ error: "db error" }, { status: 500 });
  }

  // Replying 200 stops retries for events that can never succeed.
  if (!order) {
    console.error("Webhook for unknown Razorpay order", payment.order_id);
    return NextResponse.json({ ignored: true });
  }

  // The amount paid must match what this order costs.
  if (
    payment.amount !== Math.round(Number(order.total) * 100) ||
    (payment.currency && payment.currency !== "INR")
  ) {
    console.error("AMOUNT MISMATCH", order.id, payment.amount, order.total);
    return NextResponse.json({ ignored: true });
  }

  // Already handled, by the browser path or an earlier delivery.
  if (order.payment_status === "paid") {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  if (order.status === "awaiting_payment") {
    const { error: updateError } = await supabaseAdmin
      .from("orders")
      .update({
        status: "pending",
        payment_status: "paid",
        razorpay_payment_id: payment.id,
      })
      .eq("id", order.id)
      .eq("status", "awaiting_payment");

    if (updateError) {
      console.error(updateError);
      return NextResponse.json({ error: "db error" }, { status: 500 });
    }
  } else {
    // Money arrived for an order we had already cancelled (for example,
    // an abandoned payment that was completed very late).
    await supabaseAdmin
      .from("orders")
      .update({ payment_status: "paid", razorpay_payment_id: payment.id })
      .eq("id", order.id);
    console.error(
      "REFUND NEEDED: payment for non-pending order",
      order.id,
      payment.id,
    );
  }

  return NextResponse.json({ ok: true });
}
