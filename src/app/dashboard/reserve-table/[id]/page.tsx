import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/src/lib/supabase-admin";
import { formatDate, formatTime } from "@/src/lib/hours";
import {
  RESERVATION_TEXT,
  type ReservationStatus,
} from "@/src/lib/reservation-status";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ReservationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const { data: r } = await supabaseAdmin
    .from("reservations")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!r) notFound();

  const status = r.status as ReservationStatus;
  const maskedPhone = `${r.phone.slice(0, 3)}••••••${r.phone.slice(-4)}`;

  return (
    <main className="max-w-md ">
      <h1 className="mb-1 text-xl md:text-2xl">
        Thank you, {r.customer_name}!
      </h1>
      <p className="mb-4 text-slate-600">Your table request</p>

      <div className="space-y-1 rounded-xl border bg-white text-slate-600 p-4 text-sm">
        <p className="text-base font-semibold">
          {formatDate(r.reservation_date)} at{" "}
          {formatTime(String(r.reservation_time).slice(0, 5))}
        </p>
        <p>
          {r.party_size} {r.party_size === 1 ? "guest" : "guests"}
        </p>
        <p className="text-slate-600">Phone: {maskedPhone}</p>
        {r.notes && <p className="text-slate-600">Note: {r.notes}</p>}
        <p className="mt-3 rounded bg-slate-50 p-2 font-medium">
          {RESERVATION_TEXT[status]}
        </p>
      </div>

      <p className="mt-3 text-xs text-slate-500">
        Bookmark this page to check your reservation&apos;s status later.
      </p>
      <Link href="/dashboard" className="mt-4 inline-block text-sm underline">
        Back to the menu
      </Link>
    </main>
  );
}
