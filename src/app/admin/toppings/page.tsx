import { createClient } from "@/src/lib/supabase-server";
import AddToppingForm from "@/src/components/admin/AddToppingForm";
import EditToppingRow from "@/src/components/admin/EditToppingRow";
import type { Topping } from "@/src/types";

export default async function AdminToppingsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("toppings")
    .select("id, name, price, is_available")
    .order("name");

  if (error) return <p>Could not load toppings.</p>;

  return (
    <div>
      <h1 className="mb-4 text-xl">Toppings</h1>
      <AddToppingForm />
      <ul className="max-w-2xl divide-y rounded-xl border bg-white">
        {(data as Topping[]).map((t) => (
          <li key={t.id}>
            <EditToppingRow topping={t} />
          </li>
        ))}
      </ul>
    </div>
  );
}
