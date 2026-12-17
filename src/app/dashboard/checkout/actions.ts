"use server";

import { redirect } from "next/navigation";
import { computeQuote, type Quote, type QuoteInput } from "@/src/lib/quote";
import { supabaseAdmin } from "@/src/lib/supabase-admin";
import { getCustomerPhone } from "@/src/lib/customer-session";

export async function getQuote(input: QuoteInput): Promise<Quote> {
  return computeQuote(input);
}

export type PlaceOrderInput = QuoteInput & {
  name: string;
  address: string;
  tableNumber: string;
  notes: string;
};

export type PlaceOrderResult =
  | { ok: true; orderId: string }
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
  if (
    input.orderType === "delivery" &&
    (address.length < 5 || address.length > 300)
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
      payment_method: "cod", // online payment arrives in Phase 6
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
  return { ok: true, orderId: orderId as string };
}
