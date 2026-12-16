import "server-only";
import { cookies } from "next/headers";
import { normalizePhone } from "@/src/lib/phone";

export async function getCustomerPhone(): Promise<string | null> {
  const value = (await cookies()).get("order_phone")?.value;
  // Cookies can be edited by the user, so validate again every time.
  return value ? normalizePhone(value) : null;
}
