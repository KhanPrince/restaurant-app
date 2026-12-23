import "server-only";
import { supabaseAdmin } from "@/src/lib/supabase-admin";

export type DeliveryInfo = {
  enabled: boolean;
  maxKm: number | null;
  cheapestFee: number | null;
  lowestMinimum: number | null;
  freeOver: number | null;
};

export async function getDeliveryInfo(): Promise<DeliveryInfo | null> {
  const [settingsRes, zonesRes] = await Promise.all([
    supabaseAdmin
      .from("restaurant_settings")
      .select("delivery_enabled, latitude, free_delivery_over")
      .eq("id", 1)
      .single(),
    supabaseAdmin
      .from("delivery_zones")
      .select("max_km, fee, min_order, is_active"),
  ]);

  if (settingsRes.error || zonesRes.error) {
    console.error(settingsRes.error, zonesRes.error);
    return null; // show nothing rather than a wrong promise
  }

  const s = settingsRes.data;
  const zones = (zonesRes.data ?? []).filter((z) => z.is_active);

  // Delivery only counts as "on" if it can actually work.
  const enabled = s.delivery_enabled && s.latitude !== null && zones.length > 0;
  if (!enabled) {
    return {
      enabled: false,
      maxKm: null,
      cheapestFee: null,
      lowestMinimum: null,
      freeOver: null,
    };
  }

  return {
    enabled: true,
    maxKm: Math.max(...zones.map((z) => Number(z.max_km))),
    cheapestFee: Math.min(...zones.map((z) => Number(z.fee))),
    lowestMinimum: Math.min(...zones.map((z) => Number(z.min_order))),
    freeOver:
      s.free_delivery_over === null ? null : Number(s.free_delivery_over),
  };
}
