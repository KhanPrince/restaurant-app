import { createClient } from "@/src/lib/supabase-server";
import OrdersBoard from "@/src/components/admin/OrdersBoard";
import type { KitchenOrder } from "@/src/components/admin/OrderCard";
import {
  ACTIVE_STATUSES,
  RESTAURANT_TZ,
  TYPE_LABEL,
  type OrderStatus,
} from "@/src/lib/order-status";
import type { OrderType } from "@/src/lib/quote";

type FinishedOrder = {
  id: string;
  order_number: number;
  customer_name: string;
  order_type: OrderType;
  status: OrderStatus;
  total: number;
  created_at: string;
};

export default async function AdminOrdersPage() {
  const supabase = await createClient();

  const [activeRes, finishedRes] = await Promise.all([
    supabase
      .from("orders")
      .select(
        "id, order_number, customer_name, phone, order_type, address, table_number, notes, status, payment_method, payment_status, total, created_at, order_items(id, name, quantity, toppings)",
      )
      .in("status", ACTIVE_STATUSES)
      .order("created_at", { ascending: true }),
    supabase
      .from("orders")
      .select(
        "id, order_number, customer_name, order_type, status, total, created_at",
      )
      .in("status", ["completed", "rejected", "cancelled"])
      .order("created_at", { ascending: false })
      .limit(15),
  ]);

  if (activeRes.error || finishedRes.error) {
    console.error(activeRes.error, finishedRes.error);
    return <p>Could not load orders.</p>;
  }

  const finished = (finishedRes.data ?? []) as FinishedOrder[];

  return (
    <div className="bg-gray-300 p-3 rounded-xl text-slate-600">
      <h1 className="mb-4 text-xl">Orders</h1>
      <OrdersBoard
        orders={(activeRes.data ?? []) as unknown as KitchenOrder[]}
      />

      <details className="mt-8 max-w-3xl rounded-xl border bg-white">
        <summary className="cursor-pointer p-3 font-medium">
          Recently finished ({finished.length})
        </summary>
        <ul className="divide-y text-sm">
          {finished.map((o) => (
            <li key={o.id} className="flex flex-wrap items-center gap-3 p-3">
              <span className="w-14 font-semibold">#{o.order_number}</span>
              <span className="grow">
                {o.customer_name} · {TYPE_LABEL[o.order_type]}
              </span>
              <span>₹{o.total}</span>
              <span
                className={`rounded px-2 py-0.5 text-xs ${
                  o.status === "completed"
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {o.status}
              </span>
              <span className="w-16 text-right text-slate-500">
                {new Date(o.created_at).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                  timeZone: RESTAURANT_TZ,
                })}
              </span>
            </li>
          ))}
          {finished.length === 0 && (
            <li className="p-3 text-slate-400">Nothing finished yet.</li>
          )}
        </ul>
      </details>
    </div>
  );
}
