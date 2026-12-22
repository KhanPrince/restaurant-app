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
      <ul className=" grid list-none grid-cols-1 gap-4 p-0  ">
        {(data as Topping[]).map((t) => (
          <li
            key={t.id}
            className="rounded-xl border-2 overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md"
          >
            <EditToppingRow topping={t} />
          </li>
        ))}
      </ul>
    </div>
  );
}
