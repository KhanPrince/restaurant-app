"use server";

import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/src/lib/supabase-admin";
import { normalizePhone } from "@/src/lib/phone";
import { getRestaurantStatus } from "@/src/lib/restaurant-status";
import { zonedToday } from "@/src/lib/hours";
import { RESTAURANT_TZ } from "@/src/lib/order-status";
import { checkSlot, MAX_PARTY } from "@/src/lib/reservation-rules";

export type ReserveState = { message: string } | null;

export async function createReservation(
  _prev: ReserveState,
  formData: FormData,
): Promise<ReserveState> {
  const name = String(formData.get("name") ?? "").trim();
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const partySize = Number(formData.get("party_size"));
  const date = String(formData.get("date") ?? "");
  const time = String(formData.get("time") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();

  if (name.length < 2 || name.length > 60)
    return { message: "Please enter your name." };
  if (!phone) return { message: "Please enter a valid mobile number." };
  if (!Number.isInteger(partySize) || partySize < 1 || partySize > MAX_PARTY) {
    return { message: `For groups larger than ${MAX_PARTY}, please call us.` };
  }
  if (notes.length > 200) return { message: "Notes are too long." };

  const status = await getRestaurantStatus();
  if (!status) return { message: "Something went wrong. Please try again." };

  const now = zonedToday(new Date(), RESTAURANT_TZ);
  const slot = checkSlot({
    date,
    time,
    today: now.date,
    nowMinutes: now.minutes,
    hours: status.hours,
  });
  if (!slot.ok) return { message: slot.message };

  const { data: customer } = await supabaseAdmin
    .from("customers")
    .select("is_blocked")
    .eq("phone", phone)
    .maybeSingle();
  if (customer?.is_blocked) {
    return { message: "Sorry, we can't take reservations from this number." };
  }

  const { count } = await supabaseAdmin
    .from("reservations")
    .select("id", { count: "exact", head: true })
    .eq("phone", phone)
    .in("status", ["pending", "confirmed"])
    .gte("reservation_date", now.date);
  if ((count ?? 0) >= 3) {
    return {
      message:
        "You already have several upcoming reservations. Please call us to change them.",
    };
  }

  const { data, error } = await supabaseAdmin
    .from("reservations")
    .insert({
      customer_name: name,
      phone,
      party_size: partySize,
      reservation_date: date,
      reservation_time: time,
      notes: notes || null,
    })
    .select("id")
    .single();

  if (error?.code === "23505") {
    return { message: "You already have a reservation for that time." };
  }
  if (error || !data) {
    console.error(error);
    return { message: "We couldn't save your reservation. Please try again." };
  }

  redirect(`/dashboard/reserve-table/${data.id}`);
}
