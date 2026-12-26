import { getRestaurantStatus } from "@/src/lib/restaurant-status";
import { getDeliveryInfo } from "@/src/lib/delivery-info";
import {
  ClockIcon,
  TruckIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";

export default async function StoreNotice() {
  const status = await getRestaurantStatus();
  if (!status) return null;

  // 1. Restaurant is closed or paused: show only the status notice and skip delivery query
  if (!status.canOrder) {
    return (
      <div
        role="status"
        className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
      >
        <ClockIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <p>
          <span className="font-semibold">{status.message}</span> You can still
          browse the menu.
        </p>
      </div>
    );
  }

  // 2. Restaurant is open & accepting orders: fetch and show delivery info
  const info = await getDeliveryInfo();
  if (!info) return null;

  if (!info.enabled) {
    return (
      <div
        role="status"
        className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-900"
      >
        <ExclamationTriangleIcon className="h-4 w-4 shrink-0 text-amber-600" />
        <p>
          Delivery isn&apos;t available right now.{" "}
          <span className="font-semibold">Pickup and dine-in are open.</span>
        </p>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="mb-4 flex items-center gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-2.5 text-xs text-slate-700"
    >
      <TruckIcon className="h-4 w-4 shrink-0 text-blue-600" />
      <p>
        <span className="font-semibold text-slate-900">Delivery</span> within{" "}
        {info.maxKm} km starting from{" "}
        <span className="font-semibold text-slate-900">
          ₹{info.cheapestFee}
        </span>
        , minimum order from{" "}
        <span className="font-semibold text-slate-900">
          ₹{info.lowestMinimum}
        </span>
        {info.freeOver !== null && (
          <>
            {" "}
            ·{" "}
            <span className="font-semibold text-emerald-700">
              Free delivery above ₹{info.freeOver}
            </span>
          </>
        )}
      </p>
    </div>
  );
}
