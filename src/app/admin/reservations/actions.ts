"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/src/lib/supabase-server";
import {
  reservationActions,
  type ReservationStatus,
} from "@/src/lib/reservation-status";
import type { UpdateState } from "@/src/app/admin/menu/actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function updateReservation(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const id = String(formData.get("id") ?? "");
  const to = String(formData.get("to") ?? "") as ReservationStatus;
  if (!UUID.test(id)) return { ok: false, message: "Invalid reservation." };

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("reservations")
    .select("status")
    .eq("id", id)
    .maybeSingle();

  if (!current) return { ok: false, message: "Reservation not found." };
  if (!reservationActions(current.status).some((a) => a.to === to)) {
    return {
      ok: false,
      message: "This reservation was already updated. Refresh.",
    };
  }

  const { data, error } = await supabase
    .from("reservations")
    .update({ status: to })
    .eq("id", id)
    .eq("status", current.status) // compare and set
    .select("id");

  if (error || !data?.length) {
    return { ok: false, message: "Someone else just updated this. Refresh." };
  }

  revalidatePath("/admin/reservations");
  revalidatePath(`/dashboard/reservations/${id}`);
  return { ok: true, message: "Updated ✓" };
}
