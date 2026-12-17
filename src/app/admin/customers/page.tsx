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
      <div className="bg-gray-300 p-3 text-slate-600 rounded-xl max-w-md mx-auto">
        <h1 className="mb-4 text-xl text-blue-600">Customers</h1>

        <form action="/admin/customers" className="mb-4 flex  gap-2">
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search by phone number"
            className="grow bg-white rounded border p-2 text-sm"
          />
          <button className="rounded-md bg-white border px-3 text-sm">
            Search
          </button>
        </form>

        {customers.length === 0 ? (
          <p className="text-sm text-slate-500">No customers found.</p>
        ) : (
          <ul className="max-w-4xl divide-y rounded-xl border bg-white">
            {customers.map((c) => (
              <li key={c.id}>
                <CustomerRow customer={c} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
