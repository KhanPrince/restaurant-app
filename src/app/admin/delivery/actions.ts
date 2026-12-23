"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/src/lib/supabase-server";
import type { UpdateState } from "@/src/app/admin/menu/actions";

// "" or junk -> null, otherwise the number
function num(value: FormDataEntryValue | null): number | null {
  const text = String(value ?? "").trim();
  if (text === "") return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
}
function refresh() {
  revalidatePath("/admin/delivery");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/order");
}

export async function saveSettings(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const delivery_enabled = formData.get("delivery_enabled") === "on";
  const latitude = num(formData.get("latitude"));
  const longitude = num(formData.get("longitude"));
  const free_delivery_over = num(formData.get("free_delivery_over"));

  if (latitude !== null && (latitude < -90 || latitude > 90)) {
    return { ok: false, message: "Latitude must be between -90 and 90." };
  }
  if (longitude !== null && (longitude < -180 || longitude > 180)) {
    return { ok: false, message: "Longitude must be between -180 and 180." };
  }
  if ((latitude === null) !== (longitude === null)) {
    return { ok: false, message: "Enter both latitude and longitude." };
  }
  if (delivery_enabled && latitude === null) {
    return {
      ok: false,
      message: "Set the restaurant location before turning delivery on.",
    };
  }
  if (
    free_delivery_over !== null &&
    (free_delivery_over <= 0 || free_delivery_over > 100000)
  ) {
    return { ok: false, message: "Free delivery threshold must be above 0." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("restaurant_settings")
    .update({ delivery_enabled, latitude, longitude, free_delivery_over })
    .eq("id", 1)
    .select("id");

  if (error || !data?.length) {
    return { ok: false, message: "Could not save. Try logging in again." };
  }

  refresh();
  return { ok: true, message: "Saved ✓" };
}

function readZone(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const max_km = num(formData.get("max_km"));
  const fee = num(formData.get("fee"));
  const min_order = num(formData.get("min_order")) ?? 0;
  const is_active = formData.get("is_active") === "on";

  if (name.length < 1 || name.length > 40) {
    return { error: "Name must be 1 to 40 characters." } as const;
  }
  if (max_km === null || max_km <= 0 || max_km > 100) {
    return { error: "Distance must be above 0 and at most 100 km." } as const;
  }
  if (fee === null || fee < 0 || fee > 2000) {
    return { error: "Fee must be from 0 to 2000." } as const;
  }
  if (min_order < 0 || min_order > 10000) {
    return { error: "Minimum order must be from 0 to 10000." } as const;
  }
  return { value: { name, max_km, fee, min_order, is_active } } as const;
}

export async function addZone(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const parsed = readZone(formData);
  if ("error" in parsed) return { ok: false, message: parsed.error as string };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("delivery_zones")
    .insert({ ...parsed.value, is_active: true })
    .select("id");

  if (error?.code === "23505") {
    return { ok: false, message: "A zone with that distance already exists." };
  }
  if (error || !data?.length) {
    return { ok: false, message: "Could not add the zone." };
  }

  refresh();
  return { ok: true, message: "Zone added ✓" };
}

export async function updateZone(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return { ok: false, message: "Invalid zone." };

  const parsed = readZone(formData);
  if ("error" in parsed) return { ok: false, message: parsed.error as string };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("delivery_zones")
    .update(parsed.value)
    .eq("id", id)
    .select("id");

  if (error?.code === "23505") {
    return {
      ok: false,
      message: "Another zone already ends at that distance.",
    };
  }
  if (error || !data?.length) {
    return { ok: false, message: "Update failed. Try logging in again." };
  }

  refresh();
  return { ok: true, message: "Saved ✓" };
}

export async function deleteZone(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return { ok: false, message: "Invalid zone." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("delivery_zones")
    .delete()
    .eq("id", id)
    .select("id");

  if (error || !data?.length) {
    return { ok: false, message: "Could not delete the zone." };
  }

  refresh();
  return { ok: true, message: "Deleted ✓" };
}
