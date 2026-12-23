import { getRestaurantStatus } from "@/src/lib/restaurant-status";
import { WEEKDAY_NAMES, formatTime, nowInZone } from "@/src/lib/hours";
import { RESTAURANT_TZ } from "@/src/lib/order-status";

export const dynamic = "force-dynamic";

const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export default async function ContactPage() {
  const status = await getRestaurantStatus();
  if (!status)
    return <p>Sorry, we couldn&apos;t load our details. Please try again.</p>;

  const today = nowInZone(new Date(), RESTAURANT_TZ).weekday;
  const hasPin = status.latitude !== null && status.longitude !== null;

  return (
    <main className=" ">
      <div className="rounded-xl mb-4 p-3 bg-white text-slate-600">
        {" "}
        <h1 className="mb-1 text-xl md:text-2xl">{status.name}</h1>
        <p
          className={`mb-4 text-sm font-medium ${
            status.openNow && !status.paused ? "text-green-700" : "text-red-600"
          }`}
        >
          {status.paused
            ? "Orders paused"
            : status.openNow
              ? "Open now"
              : "Closed now"}
        </p>
      </div>

      <div className="  grid gap-6 md:grid-cols-2">
        <div className="bg-white  rounded-xl p-3 text-slate-600 space-y-4">
          {status.address && <p>{status.address}</p>}
          {status.phone && (
            <p>
              <a
                href={`tel:${status.phone.replace(/[^+\d]/g, "")}`}
                className="underline"
              >
                {status.phone}
              </a>
            </p>
          )}
          {hasPin && (
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${status.latitude},${status.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-md border px-3 py-2 text-sm"
            >
              Get directions
            </a>
          )}

          <table className="w-full text-sm">
            <caption className="mb-2 text-left font-medium">
              Opening hours
            </caption>
            <tbody>
              {DISPLAY_ORDER.map((weekday) => {
                const day = status.hours.find((h) => h.weekday === weekday);
                if (!day) return null;
                return (
                  <tr
                    key={weekday}
                    className={` border-b-2 rounded-xl  overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md ${weekday === today ? "font-semibold" : ""}`}
                  >
                    <td className="py-1 pr-4">{WEEKDAY_NAMES[weekday]}</td>
                    <td>
                      {day.is_closed
                        ? "Closed"
                        : `${formatTime(day.open_time)} to ${formatTime(day.close_time)}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {hasPin && (
          <iframe
            title={`Map showing ${status.name}`}
            src={`https://www.google.com/maps?q=${status.latitude},${status.longitude}&z=16&output=embed`}
            className="h-72 w-full rounded-xl border md:h-full md:min-h-72"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
      </div>
    </main>
  );
}
