import { createClient } from "@/src/lib/supabase-server";
import CustomerRow, {
  type CustomerRowData,
} from "@/src/components/admin/CustomerRow";

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const digits = (q ?? "").replace(/\D/g, "").slice(0, 15);

  const supabase = await createClient();
  let query = supabase
    .from("customers")
    .select(
      "id, phone, name, is_blocked, blocked_reason, created_at, orders(count)",
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (digits) query = query.ilike("phone", `%${digits}%`);

  const { data, error } = await query;
  if (error) {
    console.error(error);
    return <p>Could not load customers.</p>;
  }

  const customers = (data ?? []) as unknown as CustomerRowData[];

  return (
    <main>
      <div className="  rounded-xl  mx-auto">
        <h1 className="mb-4 text-xl ">Customers</h1>

        <form action="/admin/customers" className="flex gap-2">
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search by phone number"
            className="grow text-slate-600 mb-4  gap-2 rounded-md border-2 overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md p-2 text-sm"
          />
          <button className="text-slate-600 mb-4   gap-2 rounded-md border-2 overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md px-3 text-sm">
            Search
          </button>
        </form>

        {customers.length === 0 ? (
          <p className="text-sm ">No customers found.</p>
        ) : (
          <ul className="  grid gap-4 text-slate-600">
            {customers.map((c) => (
              <li key={c.id} className="">
                <CustomerRow customer={c} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
