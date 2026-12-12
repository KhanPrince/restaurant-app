import { createClient } from "@/src/lib/supabase-server";
import EditMenuCard from "@/src/components/admin/editMenuCard";
import { MenuItem } from "@/src/types";

export default async function AdminMenuPage() {
  const supabase = await createClient();
  const { data: items, error } = await supabase
    .from("menu_items")
    .select(
      "id, name,image_url, price, discount_percent, is_available, is_special",
    )
    .order("id");
  console.log("items from admin/menu: ", items);

  if (error) return <p>Could not load menu items.</p>;

  return (
    <div>
      <h1 className="mb-4 text-xl">Menu control</h1>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {(items as MenuItem[])?.map((item) => (
          <EditMenuCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
