import { getDeliveryInfo } from "@/src/lib/delivery-info";

export default async function DeliveryNotice() {
  const info = await getDeliveryInfo();
  if (!info) return null;

  if (!info.enabled) {
    return (
      <p className="mb-4 rounded-md border border-yellow-400 bg-yellow-50 p-2 text-slate-600 text-xs">
        Delivery isn&apos;t available right now. Pickup and dine-in are open.
      </p>
    );
  }

  return (
    <p className="mb-4 rounded-md border bg-white p-2 text-xs text-slate-700">
      <span className="font-medium">Delivery</span> within {info.maxKm} km
      starting from ₹{info.cheapestFee} , minimum order from ₹
      {info.lowestMinimum}
      {info.freeOver !== null && ` · free delivery above ₹${info.freeOver}.`}
    </p>
  );
}
