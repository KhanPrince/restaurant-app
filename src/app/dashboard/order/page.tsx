import CartView from "@/src/components/dashboard/CartView";
import { supabase } from "@/src/lib/supabase";

export default async function OrderPage() {
  const { data: items, error } = await supabase
    .from("menu_items")
    .select("id, name, price, discount_percent, is_available, image_url");

  if (error) {
    console.error(error);
    return <p>Sorry, we couldn't load your cart. Please try again.</p>;
  }

  return (
    <main className="overflow-hidden">
      <h1 className="mb-4 text-xl md:text-2xl">Your order</h1>
      <CartView items={items ?? []} />
    </main>
  );
}
