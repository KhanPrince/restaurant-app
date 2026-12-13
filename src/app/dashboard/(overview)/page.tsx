import { roboto } from "@/src/components/fonts";
import MenuList from "@/src/components/dashboard/MenuList";
import { supabase } from "@/src/lib/supabase";

export default async function Page() {
  const [categoriesRes, itemsRes] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("menu_items").select("*").order("id"),
  ]);

  if (categoriesRes.error || itemsRes.error) {
    console.error(categoriesRes.error, itemsRes.error);
    return <p>Sorry, we couldn't load the menu. Please try again.</p>;
  }

  return (
    <main>
      <h1 className={`${roboto.className} mb-4 text-xl md:text-2xl`}>
        Dashboard
      </h1>
      <MenuList
        categories={categoriesRes.data ?? []}
        items={itemsRes.data ?? []}
      />
    </main>
  );
}
