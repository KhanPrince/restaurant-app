import type { OrderType } from "@/src/lib/quote";

export type OrderStatus =
  | "awaiting_payment"
  | "pending"
  | "accepted"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "completed"
  | "rejected"
  | "cancelled"
  | "expired";

export const ACTIVE_STATUSES: OrderStatus[] = [
  "pending",
  "accepted",
  "preparing",
  "ready",
  "out_for_delivery",
];

// Times must be shown in the restaurant's time zone, because the server
// and the browser may be in different ones.
export const RESTAURANT_TZ = "Asia/Kolkata";

export type StatusAction = { to: OrderStatus; label: string; danger?: boolean };
export const TYPE_LABEL: Record<OrderType, string> = {
  delivery: "Delivery",
  pickup: "Pickup",
  dine_in: "Dine-in",
};

export function nextActions(
  status: OrderStatus,
  type: OrderType,
): StatusAction[] {
  switch (status) {
    case "pending":
      return [
        { to: "accepted", label: "Accept" },
        { to: "rejected", label: "Reject", danger: true },
      ];
    case "accepted":
      return [
        { to: "preparing", label: "Start preparing" },
        { to: "cancelled", label: "Cancel", danger: true },
      ];
    case "preparing":
      return [{ to: "ready", label: "Mark ready" }];
    case "ready":
      return type === "delivery"
        ? [{ to: "out_for_delivery", label: "Out for delivery" }]
        : [
            {
              to: "completed",
              label: type === "pickup" ? "Handed over" : "Served",
            },
          ];
    case "out_for_delivery":
      return [{ to: "completed", label: "Delivered" }];
    default:
      return [];
  }
}
