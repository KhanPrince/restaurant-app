import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/src/lib/supabase-admin";
import { getCustomerPhone } from "@/src/lib/customer-session";
import ReviewForm from "@/src/components/dashboard/ReviewForm";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STATUS_TEXT: Record<string, string> = {
  pending: "Waiting for the restaurant to accept your order",
  accepted: "Accepted",
  preparing: "Being prepared",
  ready: "Ready",
  out_for_delivery: "Out for delivery",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
  awaiting_payment: "Waiting for your payment to complete",
  expired: "Expired, because the payment wasn't completed",
};

const TYPE_TEXT: Record<string, string> = {
  delivery: "Delivery",
  pickup: "Pickup",
  dine_in: "Dine-in",
};

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound(); // a bad id would make Postgres error

  const phone = await getCustomerPhone();

  const { data: order } = await supabaseAdmin
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", id)
    .maybeSingle();

  // Show it only to the browser that placed it.
  if (!order || order.phone !== phone) notFound();

  const maskedPhone = `${order.phone.slice(0, 3)}••••••${order.phone.slice(-4)}`;

  // Distinct dishes from this order that still exist on the menu
  const dishes = [
    ...new Map(
      (order.order_items as { menu_item_id: number | null; name: string }[])
        .filter((i) => i.menu_item_id !== null)
        .map((i) => [i.menu_item_id as number, i.name]),
    ),
  ];

  const reviewsByItem = new Map<
    number,
    { rating: number; comment: string | null }
  >();
  if (order.status === "completed" && dishes.length > 0) {
    const { data: existing } = await supabaseAdmin
      .from("reviews")
      .select("menu_item_id, rating, comment")
      .eq("customer_id", order.customer_id)
      .in(
        "menu_item_id",
        dishes.map(([id]) => id),
      );
    for (const r of existing ?? []) {
      reviewsByItem.set(r.menu_item_id, {
        rating: r.rating,
        comment: r.comment,
      });
    }
  }

  return (
    <main className="  w-full">
      <div className=" w-full md:max-w-xl md:mx-auto bg-gray-300 rounded-xl p-3 text-slate-600">
        <h1 className="mb-1 text-xl md:text-2xl text-blue-600">
          Thank you, {order.customer_name}!
        </h1>
        <p className="mb-4 text-slate-600 bg-white px-3 py-1 rounded-md">
          Your order number is <strong>#{order.order_number}</strong>
        </p>

        <div className="mb-4 rounded-xl border bg-white p-4 text-sm">
          <p className="font-medium">
            {STATUS_TEXT[order.status] ?? order.status}
          </p>
          <p className="mt-1 text-slate-600">
            {TYPE_TEXT[order.order_type]}
            {order.address && ` to ${order.address}`}
            {order.table_number && ` · Table ${order.table_number}`}
          </p>
          <p className="text-slate-600">Phone: {maskedPhone}</p>
          <p className="text-slate-600">
            Payment:{" "}
            {order.payment_status === "paid"
              ? "paid online"
              : order.payment_method === "cod"
                ? "pay when you receive it"
                : "waiting for payment"}
          </p>
        </div>

        <ul className="space-y-2 rounded-xl border bg-white p-4 text-sm">
          {order.order_items.map(
            (item: {
              id: number;
              name: string;
              quantity: number;
              line_total: number;
              toppings: { name: string }[];
            }) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span>
                  {item.quantity} × {item.name}
                  {item.toppings.length > 0 && (
                    <span className="block text-xs text-slate-500">
                      + {item.toppings.map((t) => t.name).join(", ")}
                    </span>
                  )}
                </span>
                <span>₹{item.line_total}</span>
              </li>
            ),
          )}

          <li className="space-y-1 border-t pt-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{order.subtotal}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between">
                <span>Promo ({order.promo_code})</span>
                <span>−₹{order.discount}</span>
              </div>
            )}
            {order.delivery_fee > 0 && (
              <div className="flex justify-between">
                <span>Delivery fee</span>
                <span>₹{order.delivery_fee}</span>
              </div>
            )}
            {order.tip > 0 && (
              <div className="flex justify-between">
                <span>Tip</span>
                <span>₹{order.tip}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-semibold">
              <span>Total</span>
              <span>₹{order.total}</span>
            </div>
          </li>
        </ul>

        {order.status === "completed" && dishes.length > 0 && (
          <section className="mt-6 space-y-3">
            <h2 className="font-medium">How was your order?</h2>
            {dishes.map(([id, name]) => (
              <ReviewForm
                key={id}
                orderId={order.id}
                itemId={id}
                itemName={name}
                existing={reviewsByItem.get(id) ?? null}
              />
            ))}
          </section>
        )}

        <Link
          href="/dashboard"
          className="mt-6 inline-block  bg-blue-600  rounded-xl px-3 py-1 text-sm text-white  "
        >
          Back to the menu
        </Link>
      </div>
    </main>
  );
}
