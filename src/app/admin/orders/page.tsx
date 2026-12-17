import { createClient } from "@/src/lib/supabase-server";
import OrdersBoard from "@/src/components/admin/OrdersBoard";
import type { KitchenOrder } from "@/src/components/admin/OrderCard";
import { ACTIVE_STATUSES } from "@/src/lib/order-status";

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, customer_name, phone, order_type, address, table_number, notes, status, payment_method, payment_status, total, created_at, order_items(id, name, quantity, toppings)",
    )
    .in("status", ACTIVE_STATUSES)
    .order("created_at", { ascending: true });

  if (error) {
    console.error(error);
    return <p>Could not load orders.</p>;
  }

  return (
    <div className="bg-gray-300 p-3 rounded-xl text-slate-600">
      <h1 className="mb-4 text-xl">Orders</h1>
      <OrdersBoard orders={(data ?? []) as unknown as KitchenOrder[]} />
    </div>
  );
}
