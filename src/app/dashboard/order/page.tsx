import CartView from "@/src/components/dashboard/CartView";
import DeliveryNotice from "@/src/components/dashboard/DeliveryNotice";
import { supabase } from "@/src/lib/supabase";

export default async function OrderPage() {
  const [itemsRes, toppingsRes] = await Promise.all([
    supabase
      .from("menu_items")
      .select("id, name, price, discount_percent, is_available, image_url"),
    supabase.from("toppings").select("id, name, price, is_available"),
  ]);

  if (itemsRes.error || toppingsRes.error) {
    console.error(itemsRes.error, toppingsRes.error);
    return <p>Sorry, we couldn't load your cart. Please try again.</p>;
  }

  return (
    <main className="overflow-hidden">
      <h1 className="mb-4 text-xl md:text-2xl">Your order</h1>
      <DeliveryNotice />
      <CartView items={itemsRes.data ?? []} toppings={toppingsRes.data ?? []} />
    </main>
  );
}
