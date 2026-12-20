"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/src/lib/supabase-server";
import { razorpay } from "@/src/lib/razorpay";
import type { UpdateState } from "@/src/app/admin/menu/actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function refundOrder(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const id = String(formData.get("id") ?? "");
  if (!UUID.test(id)) return { ok: false, message: "Invalid order." };

  // Runs as the logged-in staff member. Non-staff can't even read the order.
  const supabase = await createClient();
  const { data: order } = await supabase
    .from("orders")
    .select(
      "id, status, total, payment_method, payment_status, razorpay_payment_id",
    )
    .eq("id", id)
    .maybeSingle();

  if (!order) return { ok: false, message: "Order not found." };

  if (
    order.payment_method !== "online" ||
    order.payment_status !== "paid" ||
    !order.razorpay_payment_id ||
    !["expired", "cancelled", "rejected"].includes(order.status)
  ) {
    return { ok: false, message: "This order isn't eligible for a refund." };
  }

  // Step 1: claim it, so a double click can't refund twice.
  const { data: claimed } = await supabase
    .from("orders")
    .update({ payment_status: "refunded" })
    .eq("id", id)
    .eq("payment_status", "paid")
    .select("id");

  if (!claimed?.length) return { ok: false, message: "Already handled." };

  // Step 2: do the real refund. If it fails, put the order back.
  try {
    await razorpay.payments.refund(order.razorpay_payment_id, {
      amount: Math.round(Number(order.total) * 100),
      notes: { order_id: order.id },
    });
  } catch (e) {
    console.error(e);
    await supabase
      .from("orders")
      .update({ payment_status: "paid" })
      .eq("id", id);
    return {
      ok: false,
      message: "Razorpay couldn't refund this. Check the Razorpay dashboard.",
    };
  }

  revalidatePath("/admin/orders");
  return { ok: true, message: "Refunded ✓" };
}
