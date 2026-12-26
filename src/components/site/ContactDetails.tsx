import Link from "next/link";
import { getRestaurantStatus } from "@/src/lib/restaurant-status";
import { WEEKDAY_NAMES, formatTime, nowInZone } from "@/src/lib/hours";
import { RESTAURANT_TZ } from "@/src/lib/order-status";
import {
  ArrowLeftIcon,
  MapPinIcon,
  PhoneIcon,
  ClockIcon,
  ArrowTopRightOnSquareIcon,
} from "@heroicons/react/24/outline";

const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export default async function ContactDetails() {
  const status = await getRestaurantStatus();

  if (!status) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          Sorry, we couldn&apos;t load our contact details right now. Please try
          again.
        </div>
      </main>
    );
  }

  const today = nowInZone(new Date(), RESTAURANT_TZ).weekday;
  const hasPin = status.latitude !== null && status.longitude !== null;

  const statusText = status.paused
    ? "Orders paused"
    : status.openNow
      ? "Open now"
      : "Closed now";

  const statusBadgeStyle = status.canOrder
    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
    : status.paused
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : "bg-rose-50 text-rose-700 border-rose-200";

  const statusDotStyle = status.canOrder
    ? "bg-emerald-500"
    : status.paused
      ? "bg-amber-500"
      : "bg-rose-500";

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      {/* Back Link */}
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition-colors hover:text-black"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to Home
      </Link>

      {/* Elevated Content Card */}
      <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-10">
        {/* Header with Live Status Pill */}
        <div className="mb-8 flex flex-col justify-between gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Contact & Location
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600">
              {status.name}
            </p>
          </div>

          <span
            className={`inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${statusBadgeStyle}`}
          >
            <span className={`h-2 w-2 rounded-full ${statusDotStyle}`} />
            {statusText}
          </span>
        </div>

        {/* Status Message Banner if Paused or Closed */}
        {status.message && (
          <div className="mb-6 rounded-xl border border-amber-200/80 bg-amber-50/80 px-4 py-3 text-sm text-amber-900">
            {status.message}
          </div>
        )}

        {/* 2-Column Layout: Details & Hours on Left, Map on Right */}
        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-6">
            {/* Address & Phone Info Box */}
            <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-5 text-sm">
              {status.address && (
                <div className="flex items-start gap-3">
                  <MapPinIcon className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                  <div>
                    <p className="font-semibold text-slate-900">Address</p>
                    <p className="mt-0.5 leading-relaxed text-slate-600">
                      {status.address}
                    </p>
                  </div>
                </div>
              )}

              {status.phone && (
                <div className="flex items-start gap-3 pt-1">
                  <PhoneIcon className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                  <div>
                    <p className="font-semibold text-slate-900">Phone</p>
                    <a
                      href={`tel:${status.phone.replace(/[^+\d]/g, "")}`}
                      className="mt-0.5 inline-block font-medium text-blue-600 transition-colors hover:text-black"
                    >
                      {status.phone}
                    </a>
                  </div>
                </div>
              )}

              {hasPin && (
                <div className="pt-2">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${status.latitude},${status.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-black"
                  >
                    <span>Get directions</span>
                    <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                  </a>
                </div>
              )}
            </div>

            {/* Opening Hours Table */}
            <div>
              <div className="mb-3 flex items-center gap-2">
                <ClockIcon className="h-5 w-5 text-blue-600" />
                <h2 className="text-lg font-bold text-slate-900">
                  Opening hours
                </h2>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200/80">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {DISPLAY_ORDER.map((weekday) => {
                      const day = status.hours.find(
                        (h) => h.weekday === weekday,
                      );
                      if (!day) return null;
                      const isToday = weekday === today;

                      return (
                        <tr
                          key={weekday}
                          className={
                            isToday
                              ? "bg-blue-50/70 font-semibold text-slate-900"
                              : "text-slate-700 hover:bg-slate-50/60"
                          }
                        >
                          <td className="px-4 py-2.5">
                            <span>{WEEKDAY_NAMES[weekday]}</span>
                            {isToday && (
                              <span className="ml-2 rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                                Today
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            {day.is_closed ? (
                              <span className="text-rose-600">Closed</span>
                            ) : (
                              `${formatTime(day.open_time)} – ${formatTime(day.close_time)}`
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Embedded Google Map */}
          {hasPin && (
            <div className="flex flex-col">
              <iframe
                title={`Map showing ${status.name}`}
                src={`https://www.google.com/maps?q=${status.latitude},${status.longitude}&z=16&output=embed`}
                className="h-80 w-full rounded-xl border border-slate-200/80 shadow-xs md:h-full md:min-h-[360px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>
      </article>

      {/* Bottom CTA Strip (Matches Pricing & Info Pages) */}
      <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/70 px-6 py-4 text-sm text-slate-700 sm:flex-row sm:items-center">
        <span>Planning a visit or want to order ahead?</span>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/reserve-table"
            className="rounded-lg border border-blue-200 bg-white px-4 py-2 font-semibold text-blue-600 transition-colors hover:border-black hover:bg-black hover:text-white"
          >
            Reserve a Table
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-black"
          >
            {status.canOrder ? "Order Now" : "View Menu"}
          </Link>
        </div>
      </div>
    </main>
  );
}
