"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/src/lib/supabase-server";

export async function updateItem(formData: FormData) {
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
    throw new Error("Invalid input");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("menu_items")
    .update({ price, discount_percent: discount, is_available, is_special })
    .eq("id", id)
    .select("id");

  if (error || !data?.length) throw new Error("Update failed");

  revalidatePath("/admin/menu");
  revalidatePath("/dashboard");
}
