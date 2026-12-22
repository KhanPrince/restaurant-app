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
import RefundRow, { RefundOrder } from "@/src/components/admin/RefundRow";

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

  const [activeRes, finishedRes, refundRes] = await Promise.all([
    supabase
      .from("orders")

      .select(
        "id, order_number, customer_name, phone, order_type, address, table_number, notes, status, payment_method, payment_status, total, created_at, order_items(id, name, quantity, toppings ), delivery_lat, delivery_lng, delivery_distance_km",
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
    supabase
      .from("orders")
      .select("id, order_number, customer_name, phone, status, total")
      .eq("payment_method", "online")
      .eq("payment_status", "paid")
      .in("status", ["expired", "cancelled", "rejected"])
      .order("created_at", { ascending: false }),
  ]);

  if (activeRes.error || finishedRes.error) {
    console.error(activeRes.error, finishedRes.error);
    return <p>Could not load orders.</p>;
  }

  const finished = (finishedRes.data ?? []) as FinishedOrder[];

  return (
    <div className="  ">
      <h1 className="mb-4 text-xl">Orders</h1>
      {(refundRes.data ?? []).length > 0 && (
        <section className="mb-4 text-slate-600  border-red-300 rounded-xl border-2 overflow-hidden  bg-red-50  shadow-sm transition hover:shadow-md ">
          <h2 className="p-3 font-medium bg-red-50 text-red-800">
            Needs a refund ({refundRes.data!.length})
          </h2>
          <ul className="  grid list-none grid-cols-1 gap-2 p-0">
            {(refundRes.data as RefundOrder[]).map((o) => (
              <li
                key={o.id}
                className=" border-2 overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md"
              >
                <RefundRow order={o} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <OrdersBoard
        orders={(activeRes.data ?? []) as unknown as KitchenOrder[]}
      />

      <details className="mt-8 border-2 text-slate-600 rounded-xl overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md">
        <summary className="cursor-pointer p-3 font-medium border-b-2 overflow-hidden border-slate-200   shadow-sm transition hover:shadow-md">
          Recently finished ({finished.length})
        </summary>
        <ul className="grid list-none grid-cols-1 gap-4 p-0 text-sm">
          {finished.map((o) => (
            <li
              key={o.id}
              className="flex items-center p-1  border-b-2 overflow-hidden border-slate-200   shadow-sm transition hover:shadow-md"
            >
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
