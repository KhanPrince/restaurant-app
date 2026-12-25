import { createClient } from "@/src/lib/supabase-server";
import ReservationRow, {
  type AdminReservation,
} from "@/src/components/admin/ReservationRow";
import { RESERVATION_ACTIVE } from "@/src/lib/reservation-status";

const COLUMNS =
  "id, customer_name, phone, party_size, reservation_date, reservation_time, notes, status";

export default async function AdminReservationsPage() {
  const supabase = await createClient();

  const [activeRes, historyRes] = await Promise.all([
    supabase
      .from("reservations")
      .select(COLUMNS)
      .in("status", RESERVATION_ACTIVE)
      .order("reservation_date")
      .order("reservation_time"),
    supabase
      .from("reservations")
      .select(COLUMNS)
      .not("status", "in", `(${RESERVATION_ACTIVE.join(",")})`)
      .order("reservation_date", { ascending: false })
      .order("reservation_time", { ascending: false })
      .limit(20),
  ]);

  if (activeRes.error || historyRes.error) {
    console.error(activeRes.error, historyRes.error);
    return <p>Could not load reservations.</p>;
  }

  const active = (activeRes.data ?? []) as AdminReservation[];
  const history = (historyRes.data ?? []) as AdminReservation[];

  return (
    <div className="bg-white text-slate-600 p-3 rounded-xl">
      <h1 className="mb-4 text-xl">Reservations</h1>

      <h2 className="mb-2 font-medium">Upcoming ({active.length})</h2>
      <ul className="mb-8 max-w-4xl divide-y rounded-xl border bg-white">
        {active.map((r) => (
          <li key={r.id}>
            <ReservationRow r={r} />
          </li>
        ))}
        {active.length === 0 && (
          <li className="p-3 text-sm text-slate-400">
            No upcoming reservations.
          </li>
        )}
      </ul>

      <details className="max-w-4xl rounded-xl border bg-white">
        <summary className="cursor-pointer p-3 font-medium">
          Recent history ({history.length})
        </summary>
        <ul className="divide-y">
          {history.map((r) => (
            <li key={r.id}>
              <ReservationRow r={r} />
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
