import { createClient } from "@/src/lib/supabase-server";
import DeliverySettingsForm from "@/src/components/admin/DeliverySettingsForm";
import ZoneRow from "@/src/components/admin/ZoneRow";
import AddZoneForm from "@/src/components/admin/AddZoneForm";
import type { DeliveryZone, RestaurantSettings } from "@/src/types";

export default async function AdminDeliveryPage() {
  const supabase = await createClient();

  const [settingsRes, zonesRes] = await Promise.all([
    supabase
      .from("restaurant_settings")
      .select("delivery_enabled, latitude, longitude, free_delivery_over")
      .eq("id", 1)
      .single(),
    supabase
      .from("delivery_zones")
      .select("id, name, max_km, fee, min_order, is_active")
      .order("max_km"),
  ]);

  if (settingsRes.error || zonesRes.error) {
    console.error(settingsRes.error, zonesRes.error);
    return <p>Could not load delivery settings.</p>;
  }

  const zones = (zonesRes.data ?? []) as DeliveryZone[];

  return (
    <div className=" ">
      <h1 className="mb-4 text-xl">Delivery</h1>
      {(settingsRes.data as RestaurantSettings).delivery_enabled &&
        !zones.some((z) => z.is_active) && (
          <p className="mb-4 max-w-2xl rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
            Delivery is switched on, but there are no active zones, so customers
            can&apos;t order delivery. Add or activate a zone.
          </p>
        )}
      <DeliverySettingsForm settings={settingsRes.data as RestaurantSettings} />

      <h2 className="mb-2 font-medium">Delivery zones</h2>
      <p className="mb-3 max-w-2xl text-sm text-slate-500">
        Distance is measured in a straight line from the restaurant. A customer
        is charged by the smallest zone that covers them.
      </p>
      <AddZoneForm />
      <ul className="grid list-none grid-cols-1 gap-4 p-0 ">
        {zones.map((z) => (
          <li
            key={z.id}
            className="rounded-xl border-2 overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md"
          >
            <ZoneRow zone={z} />
          </li>
        ))}
        {zones.length === 0 && (
          <li className="rounded-xl border-2 overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md">
            No zones yet.
          </li>
        )}
      </ul>
    </div>
  );
}
