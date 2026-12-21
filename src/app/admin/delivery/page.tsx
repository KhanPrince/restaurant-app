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
    <div className="text-slate-600 bg-gray-300 p-3 rounded-xl mt-0">
      <h1 className="mb-4 text-xl">Delivery</h1>
      <DeliverySettingsForm settings={settingsRes.data as RestaurantSettings} />

      <h2 className="mb-2 font-medium">Delivery zones</h2>
      <p className="mb-3 max-w-2xl text-sm text-slate-500">
        Distance is measured in a straight line from the restaurant. A customer
        is charged by the smallest zone that covers them.
      </p>
      <AddZoneForm />
      <ul className=" divide-y   bg-white overflow-hidden rounded-xl">
        {zones.map((z) => (
          <li key={z.id}>
            <ZoneRow zone={z} />
          </li>
        ))}
        {zones.length === 0 && (
          <li className="p-3 text-sm text-slate-400">No zones yet.</li>
        )}
      </ul>
    </div>
  );
}
