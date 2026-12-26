import Link from "next/link";
import Image from "next/image";
import { getRestaurantStatus } from "@/src/lib/restaurant-status";
import { MapPinIcon, PhoneIcon, ClockIcon } from "@heroicons/react/24/outline";

const INFO = [
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact us" },
  { href: "/pricing", label: "Pricing details" },
  { href: "/terms", label: "Terms and Conditions" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/refund-policy", label: "Cancellation and Refund Policy" },
];

export default async function SiteFooter() {
  const status = await getRestaurantStatus();

  return (
    <footer className="mt-16 bg-blue-600 text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {/* Column 1: Brand Logo, Address, Phone & Live Status */}
        <div className="space-y-4">
          <Link href="/" className="inline-flex items-center">
            <Image
              src="/kp-foods-logo.svg"
              alt="KP Foods Logo"
              width={210}
              height={108}
              className="h-auto w-32 object-contain brightness-0 invert transition duration-200 hover:brightness-100 hover:invert-0 md:w-36"
            />
          </Link>

          {status?.name && (
            <p className="text-base font-semibold text-white">{status.name}</p>
          )}

          <div className="space-y-2 text-sm text-blue-100">
            {status?.address && (
              <p className="flex items-start gap-2">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-white" />
                <span>{status.address}</span>
              </p>
            )}

            {status?.phone && (
              <p className="flex items-center gap-2">
                <PhoneIcon className="h-4 w-4 shrink-0 text-white" />
                <a
                  href={`tel:${status.phone.replace(/[^+\d]/g, "")}`}
                  className="transition-colors hover:text-black"
                >
                  {status.phone}
                </a>
              </p>
            )}

            {status && (
              <p className="flex items-center gap-2 pt-1">
                <ClockIcon className="h-4 w-4 shrink-0 text-white" />
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-700/80 px-2.5 py-0.5 text-xs font-medium text-white">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      status.canOrder
                        ? "bg-emerald-400"
                        : status.paused
                          ? "bg-amber-400"
                          : "bg-rose-400"
                    }`}
                  />
                  {status.paused
                    ? "Orders Paused"
                    : status.openNow
                      ? "Open Now"
                      : "Currently Closed"}
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Column 2: Legal & Information Links */}
        <div>
          <h3 className="mb-3 text-xs font-bold tracking-wider text-blue-200 uppercase">
            Information & Policies
          </h3>
          <nav aria-label="Information" className="flex flex-col gap-2 text-sm">
            {INFO.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="w-fit text-white transition-colors duration-200 hover:text-black"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Column 3: Quick Actions & Staff Portal */}
        <div>
          <h3 className="mb-3 text-xs font-bold tracking-wider text-blue-200 uppercase">
            Quick Links
          </h3>
          <nav aria-label="Order" className="flex flex-col gap-2 text-sm">
            <Link
              href="/dashboard"
              className="w-fit text-white transition-colors duration-200 hover:text-black"
            >
              Menu and ordering
            </Link>
            <Link
              href="/dashboard/reserve-table"
              className="w-fit text-white transition-colors duration-200 hover:text-black"
            >
              Reserve a table
            </Link>
            <Link
              href="/dashboard/reviews"
              className="w-fit text-white transition-colors duration-200 hover:text-black"
            >
              Reviews
            </Link>

            <div className="pt-4">
              <Link
                href="/login"
                className="inline-block rounded-md border border-white/30 px-3 py-1.5 text-xs font-medium text-white transition-colors duration-200 hover:border-black hover:bg-black hover:text-white"
              >
                Staff login
              </Link>
            </div>
          </nav>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-white/20 bg-blue-700/50 py-4 text-center text-xs text-blue-100">
        © {new Date().getFullYear()} {status?.name ?? "KP Foods"}. All rights
        reserved.
      </div>
    </footer>
  );
}
