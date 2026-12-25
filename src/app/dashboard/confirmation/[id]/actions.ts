"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/src/lib/supabase-admin";
import { getCustomerPhone } from "@/src/lib/customer-session";
import { firstName, parseReview } from "@/src/lib/reviews";

export type ReviewState = { ok: boolean; message: string } | null;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function submitReview(
  _prev: ReviewState,
  formData: FormData,
): Promise<ReviewState> {
  const phone = await getCustomerPhone();
  if (!phone)
    return {
      ok: false,
      message: "Please enter your phone number again to review.",
    };

  const orderId = String(formData.get("order_id") ?? "");
  const itemId = Number(formData.get("menu_item_id"));
  if (!UUID.test(orderId) || !Number.isInteger(itemId)) {
    return { ok: false, message: "Invalid review." };
  }

  const parsed = parseReview(formData.get("rating"), formData.get("comment"));
  if (!parsed.ok) return { ok: false, message: parsed.message };

  const { data: order } = await supabaseAdmin
    .from("orders")
    .select(
      "id, status, phone, customer_id, customer_name, order_items(menu_item_id)",
    )
    .eq("id", orderId)
    .maybeSingle();

  if (!order || order.phone !== phone) {
    return { ok: false, message: "Order not found." };
  }
  if (order.status !== "completed") {
    return {
      ok: false,
      message: "You can review once your order is complete.",
    };
  }
  if (
    !order.order_items.some(
      (i: { menu_item_id: number | null }) => i.menu_item_id === itemId,
    )
  ) {
    return { ok: false, message: "That dish isn't part of this order." };
  }

  const { data: customer } = await supabaseAdmin
    .from("customers")
    .select("is_blocked")
    .eq("id", order.customer_id)
    .single();
  if (customer?.is_blocked) {
    return {
      ok: false,
      message: "Sorry, we can't accept reviews from this number.",
    };
  }

  // Insert, or replace this customer's earlier review of the same dish.
  // is_hidden isn't in this list, so a hidden review stays hidden after an edit.
  const { error } = await supabaseAdmin.from("reviews").upsert(
    {
      menu_item_id: itemId,
      customer_id: order.customer_id,
      order_id: order.id,
      author_name: firstName(order.customer_name),
      rating: parsed.rating,
      comment: parsed.comment,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "customer_id,menu_item_id" },
  );

  if (error) {
    console.error(error);
    return {
      ok: false,
      message: "We couldn't save your review. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/reviews");
  revalidatePath(`/dashboard/confirmation/${orderId}`);
  return { ok: true, message: "Thanks for your review ✓" };
}
