"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/src/lib/supabase-server";
import type { UpdateState } from "@/src/app/admin/menu/actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function setBlocked(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const id = String(formData.get("id") ?? "");
  const blocked = formData.get("blocked") === "true";
  const reason = String(formData.get("reason") ?? "").trim();

  if (!UUID.test(id)) return { ok: false, message: "Invalid customer." };
  if (reason.length > 200) {
    return { ok: false, message: "Reason must be under 200 characters." };
  }

  // Runs as the logged-in staff member, so RLS decides if this is allowed.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customers")
    .update({
      is_blocked: blocked,
      blocked_reason: blocked ? reason || null : null,
    })
    .eq("id", id)
    .select("id");

  if (error || !data?.length) {
    return { ok: false, message: "Update failed. Try logging in again." };
  }

  revalidatePath("/admin/customers");
  return { ok: true, message: blocked ? "Blocked ✓" : "Unblocked ✓" };
}
