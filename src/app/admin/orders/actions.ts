"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/src/lib/supabase-server";
import { nextActions, type OrderStatus } from "@/src/lib/order-status";
import type { UpdateState } from "@/src/app/admin/menu/actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function updateOrderStatus(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const id = String(formData.get("id") ?? "");
  const to = String(formData.get("to") ?? "") as OrderStatus;
  if (!UUID.test(id)) return { ok: false, message: "Invalid order." };

  const supabase = await createClient();

  const { data: order, error } = await supabase
    .from("orders")
    .select("status, order_type, payment_method")
    .eq("id", id)
    .maybeSingle();

  if (error || !order) return { ok: false, message: "Order not found." };

  // Is this move allowed from the order's CURRENT status?
  const allowed = nextActions(order.status, order.order_type).some(
    (a) => a.to === to,
  );
  if (!allowed) {
    return {
      ok: false,
      message: "This order was already updated. Refresh to see the latest.",
    };
  }

  const changes: { status: OrderStatus; payment_status?: string } = {
    status: to,
  };
  // Cash is collected when the order is handed over.
  if (to === "completed" && order.payment_method === "cod") {
    changes.payment_status = "paid";
  }

  // The second .eq makes this "compare and set": it only updates if the
  // status is STILL what we read a moment ago.
  const { data, error: updateError } = await supabase
    .from("orders")
    .update(changes)
    .eq("id", id)
    .eq("status", order.status)
    .select("id");

  if (updateError || !data?.length) {
    return {
      ok: false,
      message: "Someone else just updated this order. Refresh.",
    };
  }

  revalidatePath("/admin/orders");
  return { ok: true, message: "Updated ✓" };
}
