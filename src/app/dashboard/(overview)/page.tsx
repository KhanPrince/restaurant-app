import { roboto } from "@/src/components/fonts";
import MenuList from "@/src/components/MenuList";
import {
  CardsSkeleton,
  LatestInvoicesSkeleton,
  RevenueChartSkeleton,
} from "@/src/components/skeltons";
import { supabase } from "@/src/lib/supabase";
import { Suspense } from "react";

export default async function Page() {
  const [{ data: categories }, { data: items }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("menu_items").select("*").order("id"),
  ]);
  return (
    <main>
      <h1 className={`${roboto.className} mb-4 text-xl md:text-2xl`}>
        Dashboard
      </h1>
      <div>
        <MenuList categories={categories ?? []} items={items ?? []} />
      </div>
      {/* <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Suspense fallback={<CardsSkeleton />}>
          <h1>cardWrapper</h1>
        </Suspense>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-4 lg:grid-cols-8">
        <Suspense fallback={<RevenueChartSkeleton />}>
          <h1>revenue chart</h1>
        </Suspense>
        <Suspense fallback={<LatestInvoicesSkeleton />}>
          <h1>latestInvoices</h1>
        </Suspense>
      </div> */}
    </main>
  );
}
