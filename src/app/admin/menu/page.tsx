import { createClient } from "@/src/lib/supabase-server";
import { updateItem } from "./actions";

export default async function AdminMenuPage() {
  const supabase = await createClient();
  const { data: items, error } = await supabase
    .from("menu_items")
    .select("id, name, price, discount_percent, is_available, is_special")
    .order("id");

  if (error) return <p>Could not load menu items.</p>;

  return (
    <div>
      <h1 className="mb-4 text-xl">Menu control</h1>

      <div className="flex flex-col gap-3">
        {items?.map((item) => (
          <form
            key={item.id}
            action={updateItem}
            className="flex flex-wrap items-center gap-4 rounded border p-3"
          >
            <input type="hidden" name="id" value={item.id} />

            <span className="w-40 font-medium">{item.name}</span>

            <label className="flex items-center gap-1 text-sm">
              Price
              <input
                name="price"
                type="number"
                step="0.01"
                min="0.01"
                defaultValue={item.price}
                className="w-24 rounded border p-1"
              />
            </label>

            <label className="flex items-center gap-1 text-sm">
              Discount %
              <input
                name="discount_percent"
                type="number"
                min="0"
                max="100"
                defaultValue={item.discount_percent}
                className="w-20 rounded border p-1"
              />
            </label>

            <label className="flex items-center gap-1 text-sm">
              <input
                name="is_available"
                type="checkbox"
                defaultChecked={item.is_available}
              />
              In stock
            </label>

            <label className="flex items-center gap-1 text-sm">
              <input
                name="is_special"
                type="checkbox"
                defaultChecked={item.is_special}
              />
              Daily special
            </label>

            <button className="rounded bg-black px-3 py-1 text-sm text-white">
              Save
            </button>
          </form>
        ))}
      </div>
    </div>
  );
}
