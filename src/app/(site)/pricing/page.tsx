import Link from "next/link";
import { supabase } from "@/src/lib/supabase";
import { supabaseAdmin } from "@/src/lib/supabase-admin";
import { unitPrice } from "@/src/lib/pricing";
import { getDeliveryInfo } from "@/src/lib/delivery-info";
import { getRestaurantStatus } from "@/src/lib/restaurant-status";
import {
  ArrowLeftIcon,
  TruckIcon,
  CreditCardIcon,
} from "@heroicons/react/24/outline";

export const metadata = { title: "Pricing details" };

export default async function PricingPage() {
  const [catRes, itemRes, zoneRes, delivery, status] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, sort_order")
      .order("sort_order"),
    supabase
      .from("menu_items")
      .select("id, category_id, name, price, discount_percent, is_available")
      .eq("is_available", true)
      .order("name"),
    supabaseAdmin
      .from("delivery_zones")
      .select("name, max_km, fee, min_order")
      .eq("is_active", true)
      .order("max_km"),
    getDeliveryInfo(),
    getRestaurantStatus(),
  ]);

  if (catRes.error || itemRes.error || zoneRes.error) {
    console.error(catRes.error, itemRes.error, zoneRes.error);
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          Sorry, we couldn&apos;t load our prices right now. Please try again.
        </div>
      </main>
    );
  }

  const categories = catRes.data ?? [];
  const items = itemRes.data ?? [];
  const zones = zoneRes.data ?? [];

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition-colors hover:text-black"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to Home
      </Link>

      <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-10">
        {/* Header */}
        <div className="mb-8 border-b border-slate-200 pb-5">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Pricing details
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            All prices are in Indian rupees (₹). The complete total including
            applicable taxes and delivery fees is always shown before you pay.
          </p>
        </div>

        {/* Menu Categories & Prices */}
        <div className="space-y-8">
          {categories.map((cat) => {
            const inCat = items.filter((i) => i.category_id === cat.id);
            if (inCat.length === 0) return null;

            return (
              <section key={cat.id}>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900">
                    {cat.name}
                  </h2>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {inCat.length} {inCat.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50/40">
                  {inCat.map((i) => {
                    const final = unitPrice(
                      Number(i.price),
                      i.discount_percent,
                    );
                    const hasDiscount = Number(i.discount_percent) > 0;

                    return (
                      <li
                        key={i.id}
                        className="flex items-center justify-between gap-4 px-4 py-3 text-sm transition-colors hover:bg-blue-50/40"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-slate-800">
                            {i.name}
                          </span>
                          {hasDiscount && (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                              {i.discount_percent}% OFF
                            </span>
                          )}
                        </div>

                        <div className="shrink-0 text-right font-semibold text-slate-900">
                          {hasDiscount && (
                            <span className="mr-2 font-normal text-slate-400 line-through">
                              ₹{i.price}
                            </span>
                          )}
                          <span>₹{final}</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}

          {/* Delivery Charges */}
          <section className="border-t border-slate-100 pt-6">
            <div className="mb-3 flex items-center gap-2">
              <TruckIcon className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Delivery charges
              </h2>
            </div>

            {!delivery?.enabled || zones.length === 0 ? (
              <p className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 text-sm text-slate-600">
                We don&apos;t deliver right now. Pickup and dine-in are
                available.
              </p>
            ) : (
              <>
                <div className="overflow-hidden rounded-xl border border-slate-200/80">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                      <tr>
                        <th className="px-4 py-3">Distance</th>
                        <th className="px-4 py-3">Delivery fee</th>
                        <th className="px-4 py-3">Minimum order</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {zones.map((z, i) => (
                        <tr key={i} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3 font-medium text-slate-800">
                            Up to {z.max_km} km
                          </td>
                          <td className="px-4 py-3 text-slate-700">₹{z.fee}</td>
                          <td className="px-4 py-3 text-slate-700">
                            ₹{z.min_order}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {delivery.freeOver !== null && (
                  <p className="mt-3 inline-block rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800">
                    Free delivery on orders above ₹{delivery.freeOver}.
                  </p>
                )}
              </>
            )}
          </section>

          {/* Payment Methods */}
          <section className="border-t border-slate-100 pt-6">
            <div className="mb-2 flex items-center gap-2">
              <CreditCardIcon className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">Payment</h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-700">
              Pay in cash when you receive or collect your order, or pay online
              by UPI, card, or netbanking.
            </p>
          </section>
        </div>
      </article>

      {/* Bottom CTA Strip */}
      <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/70 px-6 py-4 text-sm text-slate-700 sm:flex-row sm:items-center">
        <span>Ready to place your order?</span>
        <Link
          href="/dashboard"
          className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-black"
        >
          {status?.canOrder ? "Order Online Now" : "Browse Full Menu"}
        </Link>
      </div>
    </main>
  );
}
