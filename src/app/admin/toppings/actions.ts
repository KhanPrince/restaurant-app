"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/src/lib/supabase-server";
import type { UpdateState } from "@/src/app/admin/menu/actions";

function refreshPages() {
  revalidatePath("/admin/toppings");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/order");
}

export async function updateTopping(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const id = Number(formData.get("id"));
  const price = Number(formData.get("price"));
  const is_available = formData.get("is_available") === "on";

  if (
    !Number.isInteger(id) ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 10000
  ) {
    return { ok: false, message: "Enter a price from 0 to 10000." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("toppings")
    .update({ price, is_available })
    .eq("id", id)
    .select("id");

  if (error || !data?.length) {
    return { ok: false, message: "Update failed. Try logging in again." };
  }

  refreshPages();
  return { ok: true, message: "Saved ✓" };
}

export async function addTopping(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const name = String(formData.get("name") ?? "").trim();
  const price = Number(formData.get("price"));

  if (name.length < 1 || name.length > 40) {
    return { ok: false, message: "Name must be 1 to 40 characters." };
  }
  if (!Number.isFinite(price) || price < 0 || price > 10000) {
    return { ok: false, message: "Enter a price from 0 to 10000." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("toppings")
    .insert({ name, price })
    .select("id");

  if (error?.code === "23505") {
    return { ok: false, message: "A topping with that name already exists." };
  }
  if (error || !data?.length) {
    return { ok: false, message: "Could not add the topping." };
  }

  refreshPages();
  return { ok: true, message: `Added "${name}" ✓` };
}
