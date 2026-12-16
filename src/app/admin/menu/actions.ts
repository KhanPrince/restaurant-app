"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/src/lib/supabase-server";

export type UpdateState = { ok: boolean; message: string } | null;

export async function updateItem(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const id = Number(formData.get("id"));
  const price = Number(formData.get("price"));
  const discount = Number(formData.get("discount_percent"));
  const is_available = formData.get("is_available") === "on";
  const is_special = formData.get("is_special") === "on";

  // Never trust form input, even from staff.
  if (
    !Number.isInteger(id) ||
    !(price > 0) ||
    !Number.isInteger(discount) ||
    discount < 0 ||
    discount > 100
  ) {
    return {
      ok: false,
      message: "Enter a price above 0 and a discount from 0 to 100.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("menu_items")
    .update({ price, discount_percent: discount, is_available, is_special })
    .eq("id", id)
    .select("id");

  if (error || !data?.length) {
    return { ok: false, message: "Update failed. Try logging in again." };
  }

  revalidatePath("/admin/menu");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/order");
  return { ok: true, message: "Saved ✓" };
}
export async function setItemToppings(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const itemId = Number(formData.get("menu_item_id"));
  // getAll returns EVERY checked box with this name
  const toppingIds = [...new Set(formData.getAll("topping_id").map(Number))];

  if (!Number.isInteger(itemId) || !toppingIds.every(Number.isInteger)) {
    return { ok: false, message: "Invalid input." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_menu_item_toppings", {
    p_item: itemId,
    p_toppings: toppingIds,
  });

  if (error) {
    console.error(error);
    return { ok: false, message: "Could not save toppings." };
  }

  revalidatePath("/admin/menu");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/order");
  return { ok: true, message: "Toppings saved ✓" };
}
