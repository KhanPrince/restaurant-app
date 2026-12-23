import { getRestaurantStatus } from "@/src/lib/restaurant-status";

export default async function RestaurantBanner() {
  const status = await getRestaurantStatus();
  if (!status || status.canOrder) return null;

  return (
    <p className="text-slate-600 mb-4 rounded-md border border-yellow-400 bg-yellow-50 p-3 text-sm">
      {status.message} You can still browse the menu.
    </p>
  );
}
