import { roboto } from "@/src/components/fonts";
import MenuList from "@/src/components/dashboard/MenuList";
import { supabase } from "@/src/lib/supabase";
import { Topping } from "@/src/types";
import DeliveryNotice from "@/src/components/dashboard/DeliveryNotice";

export default async function Page() {
  const [categoriesRes, itemsRes, toppingsRes, linksRes] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("menu_items").select("*").order("id"),
    supabase
      .from("toppings")
      .select("*")
      .eq("is_available", true)
      .order("name"),
    supabase.from("menu_item_toppings").select("menu_item_id, topping_id"),
  ]);

  if (
    categoriesRes.error ||
    itemsRes.error ||
    toppingsRes.error ||
    linksRes.error
  ) {
    return <p>Sorry, we couldn't load the menu. Please try again.</p>;
  }

  // Build: dish id -> list of toppings allowed on that dish
  const toppingsById = new Map(
    (toppingsRes.data ?? []).map((t) => [t.id, t as Topping]),
  );
  const toppingsByItem: Record<number, Topping[]> = {};
  for (const link of linksRes.data ?? []) {
    const topping = toppingsById.get(link.topping_id);
    if (!topping) continue; // unavailable toppings were filtered out above
    (toppingsByItem[link.menu_item_id] ??= []).push(topping);
  }

  return (
    <main>
      <h1 className={`${roboto.className} mb-4 text-xl md:text-2xl`}>
        Dashboard
      </h1>
      <DeliveryNotice />
      <MenuList
        categories={categoriesRes.data ?? []}
        items={itemsRes.data ?? []}
        toppingsByItem={toppingsByItem}
      />
    </main>
  );
}
