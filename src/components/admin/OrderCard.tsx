"use client";

import { useActionState } from "react";
import { updateOrderStatus } from "@/src/app/admin/orders/actions";
import type { UpdateState } from "@/src/app/admin/menu/actions";
import {
  nextActions,
  RESTAURANT_TZ,
  type OrderStatus,
  TYPE_LABEL,
} from "@/src/lib/order-status";
import type { OrderType } from "@/src/lib/quote";

export type KitchenOrder = {
  id: string;
  order_number: number;
  customer_name: string;
  phone: string;
  order_type: OrderType;
  address: string | null;
  table_number: string | null;
  notes: string | null;
  status: OrderStatus;
  payment_method: "cod" | "online";
  payment_status: string;
  total: number;
  created_at: string;
  order_items: {
    id: number;
    name: string;
    quantity: number;
    toppings: { name: string }[];
  }[];
  delivery_lat: number | null;
  delivery_lng: number | null;
  delivery_distance_km: number | null;
};

export default function OrderCard({ order }: { order: KitchenOrder }) {
  const [state, formAction, isPending] = useActionState<UpdateState, FormData>(
    updateOrderStatus,
    null,
  );

  const actions = nextActions(order.status, order.order_type);
  const paidOnline =
    order.payment_method === "online" && order.payment_status === "paid";

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    // Which button was clicked?
    const submitter = (e.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null;
    const action = actions.find((a) => a.to === submitter?.value);
    if (
      action?.danger &&
      !window.confirm(
        `${action.label} order #${order.order_number}?${
          paidOnline
            ? "\n\nThis order is already paid online. You will need to refund the customer afterwards."
            : ""
        }`,
      )
    ) {
      e.preventDefault();
    }
  }

  const time = new Date(order.created_at).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: RESTAURANT_TZ,
  });

  return (
    <div className="rounded-xl border-2 overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md text-slate-600 p-3">
      <div className="flex items-baseline justify-between">
        <p className="text-lg font-semibold">Order no: {order.order_number}</p>
        <p className="">{time}</p>
      </div>

      <p className="mt-1 font-medium">
        {TYPE_LABEL[order.order_type]}
        {order.table_number && ` · Table ${order.table_number}`}
      </p>
      <p>
        {order.customer_name} ·{" "}
        <a href={`tel:${order.phone}`} className="underline">
          {order.phone}
        </a>
      </p>
      {order.address && <p className="text-slate-600">{order.address}</p>}
      {order.delivery_lat !== null && order.delivery_lng !== null && (
        <a
          href={`https://www.google.com/maps?q=${order.delivery_lat},${order.delivery_lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-block text-blue-700 underline"
        >
          Open in Maps
          {order.delivery_distance_km !== null &&
            ` (${order.delivery_distance_km} km)`}
        </a>
      )}

      <ul className="grid list-none grid-cols-1 gap-6 p-0">
        {order.order_items.map((item) => (
          <li
            key={item.id}
            className="border-b-2 overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md  "
          >
            <span className="font-medium">{item.quantity} ×</span> {item.name}
            {item.toppings.length > 0 && (
              <span className="block text-xs text-slate-500">
                + {item.toppings.map((t) => t.name).join(", ")}
              </span>
            )}
          </li>
        ))}
      </ul>

      {order.notes && (
        <p className="mb-2 rounded bg-yellow-50 p-2 text-yellow-900">
          Note: {order.notes}
        </p>
      )}

      <p className="mb-3 font-medium">
        ₹{order.total}{" "}
        <span className="font-normal text-slate-500">
          {order.payment_method === "cod" && order.payment_status !== "paid"
            ? "(collect cash)"
            : "(paid)"}
        </span>
      </p>

      {actions.length > 0 && (
        <form
          action={formAction}
          onSubmit={handleSubmit}
          className="flex flex-wrap gap-2"
        >
          <input type="hidden" name="id" value={order.id} />

          <div className="w-full flex flex-row gap-1 justify-between">
            {actions.map((a) => (
              <button
                key={a.to}
                name="to"
                value={a.to}
                disabled={isPending}
                className={`rounded-md cursor-pointer flex-1  px-3 py-2 text-base text-white disabled:opacity-50 ${
                  a.danger ? "bg-red-600" : "bg-blue-600"
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </form>
      )}

      {state && !state.ok && (
        <p className="mt-2 text-red-600">{state.message}</p>
      )}
    </div>
  );
}
