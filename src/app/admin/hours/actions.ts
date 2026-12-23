"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/src/lib/supabase-server";
import type { UpdateState } from "@/src/app/admin/menu/actions";

function refresh() {
  revalidatePath("/admin/hours");
  revalidatePath("/dashboard", "layout"); // every customer page
}

export async function saveContact(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const orders_paused = formData.get("orders_paused") === "on";

  if (name.length < 1 || name.length > 60) {
    return {
      ok: false,
      message: "Restaurant name must be 1 to 60 characters.",
    };
  }
  if (phone && !/^[+0-9 ()-]{6,20}$/.test(phone)) {
    return { ok: false, message: "Enter a valid phone number." };
  }
  if (address.length > 200) {
    return { ok: false, message: "Address must be under 200 characters." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("restaurant_settings")
    .update({
      name,
      phone: phone || null,
      address: address || null,
      orders_paused,
    })
    .eq("id", 1)
    .select("id");

  if (error || !data?.length) {
    return { ok: false, message: "Could not save. Try logging in again." };
  }

  refresh();
  return { ok: true, message: "Saved ✓" };
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function saveHours(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const rows = [];

  for (let weekday = 0; weekday < 7; weekday++) {
    const is_closed = formData.get(`closed_${weekday}`) === "on";
    const open_time = String(formData.get(`open_${weekday}`) ?? "");
    const close_time = String(formData.get(`close_${weekday}`) ?? "");

    if (!is_closed) {
      if (!TIME.test(open_time) || !TIME.test(close_time)) {
        return { ok: false, message: "Enter valid opening and closing times." };
      }
      if (open_time === close_time) {
        return {
          ok: false,
          message:
            "Opening and closing times can't be the same. For all day, use 00:00 to 23:59.",
        };
      }
    }

    rows.push({
      weekday,
      is_closed,
      // Keep the old times when the day is closed and the fields are empty
      ...(TIME.test(open_time) && TIME.test(close_time)
        ? { open_time, close_time }
        : {}),
    });
  }

  const supabase = await createClient();
  const results = await Promise.all(
    rows.map((row) =>
      supabase
        .from("opening_hours")
        .update({
          is_closed: row.is_closed,
          ...("open_time" in row
            ? { open_time: row.open_time, close_time: row.close_time }
            : {}),
        })
        .eq("weekday", row.weekday)
        .select("weekday"),
    ),
  );

  if (results.some((r) => r.error || !r.data?.length)) {
    return { ok: false, message: "Could not save every day. Try again." };
  }

  refresh();
  return { ok: true, message: "Hours saved ✓" };
}
