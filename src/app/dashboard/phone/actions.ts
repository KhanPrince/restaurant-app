"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/src/lib/supabase-admin";
import { normalizePhone } from "@/src/lib/phone";

export type PhoneState = { message: string } | null;

// LATER: this is where the OTP step goes. For now we trust the number.
export async function savePhone(
  _prev: PhoneState,
  formData: FormData,
): Promise<PhoneState> {
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  if (!phone) return { message: "Please enter a valid mobile number." };

  // Create the customer if new; leave existing rows untouched.
  const { error: upsertError } = await supabaseAdmin
    .from("customers")
    .upsert({ phone }, { onConflict: "phone", ignoreDuplicates: true });

  const { data: customer, error } = await supabaseAdmin
    .from("customers")
    .select("is_blocked")
    .eq("phone", phone)
    .single();

  if (upsertError || error || !customer) {
    console.error(upsertError, error);
    return { message: "Something went wrong. Please try again." };
  }

  if (customer.is_blocked) {
    return { message: "Sorry, we can't take orders from this number." };
  }

  (await cookies()).set("order_phone", phone, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  redirect("/dashboard/checkout");
}

export async function clearPhone() {
  (await cookies()).delete("order_phone");
  redirect("/dashboard/phone");
}
