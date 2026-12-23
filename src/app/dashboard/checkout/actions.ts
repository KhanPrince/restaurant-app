"use server";

import { razorpay, verifyPaymentSignature } from "@/src/lib/razorpay";
import { redirect } from "next/navigation";
import { computeQuote, type Quote, type QuoteInput } from "@/src/lib/quote";
import { supabaseAdmin } from "@/src/lib/supabase-admin";
import { getCustomerPhone } from "@/src/lib/customer-session";

export async function getQuote(input: QuoteInput): Promise<Quote> {
  return computeQuote(input);
}

export type PaymentMethod = "cod" | "online";

export type PlaceOrderInput = QuoteInput & {
  name: string;
  address: string;
  tableNumber: string;
  notes: string;
  paymentMethod: PaymentMethod;
};

export type PaymentSession = {
  keyId: string;
  razorpayOrderId: string;
  amount: number; // in paise
};

export type PlaceOrderResult =
  | { ok: true; orderId: string; payment?: PaymentSession }
  | { ok: false; error: string };

export async function placeOrder(
  input: PlaceOrderInput,
): Promise<PlaceOrderResult> {
  const phone = await getCustomerPhone();
  if (!phone) redirect("/dashboard/phone");

  // 1. Validate the details. Everything from the browser is untrusted.
  const name = String(input.name ?? "").trim();
  const address = String(input.address ?? "").trim();
  const tableNumber = String(input.tableNumber ?? "").trim();
  const notes = String(input.notes ?? "").trim();

  if (name.length < 2 || name.length > 60) {
    return { ok: false, error: "Please enter your name." };
  }
  if (notes.length > 200) {
    return { ok: false, error: "Notes are too long." };
  }
  if (input.paymentMethod !== "cod" && input.paymentMethod !== "online") {
    return { ok: false, error: "Choose payment method." };
  }
  if (
    input.orderType === "delivery" &&
    (address.length < 5 || address.length > 100)
  ) {
    return { ok: false, error: "Please enter your delivery address." };
  }
  if (
    input.orderType === "dine_in" &&
    (tableNumber.length < 1 || tableNumber.length > 10)
  ) {
    return { ok: false, error: "Please enter your table number." };
  }

  // 2. Re-price everything on the server.
  const quote = await computeQuote(input);
  if (!quote.ok) return { ok: false, error: quote.error };
  if (quote.promoError) return { ok: false, error: quote.promoError };
  if (quote.deliveryProblem) return { ok: false, error: quote.deliveryProblem };
  if (quote.closedReason) return { ok: false, error: quote.closedReason };
  if (input.paymentMethod === "online" && quote.total < 1) {
    return {
      ok: false,
      error: "There is nothing to pay online for this order.",
    };
  }

  // 3. Look up the customer and check the block flag.
  const { data: customer, error: customerError } = await supabaseAdmin
    .from("customers")
    .select("id, is_blocked")
    .eq("phone", phone)
    .maybeSingle();

  if (customerError) {
    console.error(customerError);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
  if (!customer) redirect("/dashboard/phone");
  if (customer.is_blocked) {
    return {
      ok: false,
      error: "Sorry, we can't take orders from this number.",
    };
  }

  if (input.paymentMethod === "online") {
    const { count } = await supabaseAdmin
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("customer_id", customer.id)
      .eq("status", "awaiting_payment");

    if ((count ?? 0) >= 3) {
      return {
        ok: false,
        error:
          "You have unfinished payments. Please complete them or try again in a few minutes.",
      };
    }
  }

  // 4. Save the order and its lines in one transaction.
  const { data: orderId, error } = await supabaseAdmin.rpc("create_order", {
    p_order: {
      customer_id: customer.id,
      customer_name: name,
      phone,
      order_type: input.orderType,
      address: input.orderType === "delivery" ? address : "",
      table_number: input.orderType === "dine_in" ? tableNumber : "",
      notes,
      payment_method: input.paymentMethod,
      status: input.paymentMethod === "online" ? "awaiting_payment" : "pending",
      promo_code: quote.promoCode ?? "",
      subtotal: quote.subtotal,
      discount: quote.discount,
      delivery_fee: quote.deliveryFee,
      tip: quote.tip,
      total: quote.total,
    },
    p_items: quote.lines.map((l) => ({
      menu_item_id: l.menuItemId,
      name: l.name,
      unit_price: l.unitPrice,
      toppings: l.toppings,
      quantity: l.quantity,
      line_total: l.lineTotal,
    })),
  });

  if (error || !orderId) {
    if (error?.message.includes("customer_blocked")) {
      return {
        ok: false,
        error: "Sorry, we can't take orders from this number.",
      };
    }
    if (error?.message.includes("promo_unavailable")) {
      return { ok: false, error: "That promo code is no longer available." };
    }
    console.error(error);
    return {
      ok: false,
      error: "We couldn't place your order. Please try again.",
    };
  }
  // Best effort: remember the latest name for the admin customers page.
  await supabaseAdmin.from("customers").update({ name }).eq("id", customer.id);
  // Best effort: the kitchen's map link. A failure here shouldn't lose the order.
  if (input.orderType === "delivery" && input.location) {
    const { error: locError } = await supabaseAdmin
      .from("orders")
      .update({
        delivery_lat: input.location.lat,
        delivery_lng: input.location.lng,
        delivery_distance_km:
          quote.distanceKm === null
            ? null
            : Math.round(quote.distanceKm * 100) / 100,
      })
      .eq("id", orderId);
    if (locError) console.error(locError);
  }
  if (input.paymentMethod === "online") {
    const amount = Math.round(quote.total * 100); // rupees -> paise
    try {
      const rzpOrder = await razorpay.orders.create({
        amount,
        currency: "INR",
        receipt: orderId as string,
      });

      const { error: linkError } = await supabaseAdmin
        .from("orders")
        .update({ razorpay_order_id: rzpOrder.id })
        .eq("id", orderId);
      if (linkError) throw linkError;

      return {
        ok: true,
        orderId: orderId as string,
        payment: {
          keyId: process.env.RAZORPAY_KEY_ID!,
          razorpayOrderId: rzpOrder.id,
          amount,
        },
      };
    } catch (e) {
      console.error(e);
      // Don't leave an unpayable order behind.
      await supabaseAdmin
        .from("orders")
        .update({ status: "cancelled" })
        .eq("id", orderId);
      return {
        ok: false,
        error: "Could not start the payment. Please try again.",
      };
    }
  }

  return { ok: true, orderId: orderId as string };
}

export async function verifyPayment(input: {
  orderId: string;
  paymentId: string;
  signature: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const phone = await getCustomerPhone();
  if (!phone)
    return { ok: false, error: "Your session expired. Please try again." };

  const UUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const { orderId, paymentId, signature } = input;
  if (
    !UUID.test(orderId) ||
    typeof paymentId !== "string" ||
    paymentId.length > 100 ||
    typeof signature !== "string" ||
    signature.length > 200
  ) {
    return { ok: false, error: "Invalid payment details." };
  }

  const { data: order } = await supabaseAdmin
    .from("orders")
    .select(
      "id, status, phone, payment_method, razorpay_order_id, razorpay_payment_id",
    )
    .eq("id", orderId)
    .maybeSingle();

  if (
    !order ||
    order.phone !== phone ||
    order.payment_method !== "online" ||
    !order.razorpay_order_id
  ) {
    return { ok: false, error: "Order not found." };
  }

  // Already confirmed, for example by the webhook in the next step.
  if (order.status !== "awaiting_payment") {
    if (order.razorpay_payment_id === paymentId) return { ok: true };

    // A genuine payment that arrived after the order expired:
    // record it so staff can refund it.
    if (
      order.status === "expired" &&
      verifyPaymentSignature(order.razorpay_order_id, paymentId, signature)
    ) {
      await supabaseAdmin
        .from("orders")
        .update({ payment_status: "paid", razorpay_payment_id: paymentId })
        .eq("id", order.id)
        .eq("status", "expired")
        .is("razorpay_payment_id", null);

      return {
        ok: false,
        error:
          "Your payment arrived after this order expired. It will be refunded. Please place the order again.",
      };
    }

    return {
      ok: false,
      error:
        "This order can't accept that payment. Please contact the restaurant.",
    };
  }

  // IMPORTANT: verify against the Razorpay order id WE stored,
  // never one sent by the browser.
  if (!verifyPaymentSignature(order.razorpay_order_id, paymentId, signature)) {
    return {
      ok: false,
      error: "We couldn't verify the payment. Please contact the restaurant.",
    };
  }

  const { error } = await supabaseAdmin
    .from("orders")
    .update({
      status: "pending",
      payment_status: "paid",
      razorpay_payment_id: paymentId,
    })
    .eq("id", order.id)
    .eq("status", "awaiting_payment"); // only if nobody got there first

  if (error) {
    console.error(error);
    return {
      ok: false,
      error:
        "Payment received, but we couldn't update your order. Please contact the restaurant.",
    };
  }

  return { ok: true };
}
