import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageBody from "@/src/components/site/PageBody";
import { PAGES } from "@/src/content/pages";
import { fillPlaceholders } from "@/src/lib/page-format";
import { isPageSlug } from "@/src/lib/site-pages";
import { getRestaurantStatus } from "@/src/lib/restaurant-status";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isPageSlug(slug)) return { title: "Not found" };

  const status = await getRestaurantStatus();
  const brand = status?.name ?? "KP Foods";
  return { title: `${PAGES[slug].title} | ${brand}` };
}

export default async function InfoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isPageSlug(slug)) notFound();

  const page = PAGES[slug];
  const status = await getRestaurantStatus();
  const text = fillPlaceholders(page.body, {
    name: status?.name ?? "KP Foods",
    phone: status?.phone ?? "the restaurant",
    address: status?.address ?? "",
  });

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
      <article className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="p-6 sm:p-10">
          <h1 className="mb-6 border-b border-slate-200 pb-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {page.title}
          </h1>

          <PageBody text={text} />
        </div>
      </article>

      {/* Helpful Contact Strip */}
      {status?.phone && (
        <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/70 px-6 py-4 text-sm text-slate-700 sm:flex-row sm:items-center">
          <span>Have questions about {page.title.toLowerCase()}?</span>
          <a
            href={`tel:${status.phone.replace(/[^+\d]/g, "")}`}
            className="font-semibold text-blue-600 transition-colors hover:text-black"
          >
            Call us at {status.phone}
          </a>
        </div>
      )}
    </main>
  );
}
