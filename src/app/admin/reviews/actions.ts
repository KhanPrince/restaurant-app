"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/src/lib/supabase-server";
import type { UpdateState } from "@/src/app/admin/menu/actions";

export async function setReviewHidden(
  _prev: UpdateState,
  formData: FormData,
): Promise<UpdateState> {
  const id = Number(formData.get("id"));
  const hidden = formData.get("hidden") === "true";
  if (!Number.isInteger(id)) return { ok: false, message: "Invalid review." };

  // Runs as the logged-in staff member; RLS decides if it's allowed.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .update({ is_hidden: hidden })
    .eq("id", id)
    .select("id");

  if (error || !data?.length) {
    return { ok: false, message: "Update failed. Try logging in again." };
  }

  revalidatePath("/admin/reviews");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/reviews");
  return { ok: true, message: hidden ? "Hidden ✓" : "Visible ✓" };
}
