import Link from "next/link";
import ReservationForm from "@/src/components/dashboard/ReservationForm";
import { addDays, zonedToday } from "@/src/lib/hours";
import { RESTAURANT_TZ } from "@/src/lib/order-status";
import { MAX_DAYS_AHEAD } from "@/src/lib/reservation-rules";

export const dynamic = "force-dynamic";

export default function ReserveTablePage() {
  const today = zonedToday(new Date(), RESTAURANT_TZ).date;

  return (
    <main className="   ">
      <h1 className="mb-2 text-xl md:text-2xl">Reserve a table</h1>
      <p className="mb-4 max-w-md text-sm text-slate-600">
        Send us a request and we&apos;ll confirm it by phone. See our{" "}
        <Link href="/dashboard/contact" className="underline">
          opening hours
        </Link>
        .
      </p>
      <ReservationForm
        minDate={today}
        maxDate={addDays(today, MAX_DAYS_AHEAD)}
      />
    </main>
  );
}
