import { createClient } from "@/src/lib/supabase-server";
import EditMenuCard from "@/src/components/admin/editMenuCard";
import { MenuItem, Topping } from "@/src/types";

export default async function AdminMenuPage() {
  const supabase = await createClient();

  const [itemsRes, toppingsRes, linksRes] = await Promise.all([
    supabase
      .from("menu_items")
      .select(
        "id, name,image_url, price, discount_percent, is_available, is_special",
      )
      .order("id"),
    supabase
      .from("toppings")
      .select("id, name, price, is_available")
      .order("name"),
    supabase.from("menu_item_toppings").select("menu_item_id, topping_id"),
  ]);
  if (itemsRes.error || toppingsRes.error || linksRes.error) {
    return <p>Could not load menu items.</p>;
  }

  const links = linksRes.data ?? [];
  return (
    <div>
      <h1 className="mb-4 text-xl">Menu control</h1>

      <div className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {(itemsRes.data as MenuItem[]).map((item) => (
          <EditMenuCard
            key={item.id}
            item={item}
            toppings={(toppingsRes.data ?? []) as Topping[]}
            selectedToppingIds={links
              .filter((l) => l.menu_item_id === item.id)
              .map((l) => l.topping_id)}
          />
        ))}
      </div>
    </div>
  );
}
