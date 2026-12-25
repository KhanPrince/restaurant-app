import { supabaseAdmin } from "@/src/lib/supabase-admin";
import { RESTAURANT_TZ } from "@/src/lib/order-status";

export const dynamic = "force-dynamic";

type PublicReview = {
  id: number;
  rating: number;
  comment: string | null;
  author_name: string;
  created_at: string;
  menu_items: { name: string } | null;
};

export default async function ReviewsPage() {
  const { data, error } = await supabaseAdmin
    .from("reviews")
    .select("id, rating, comment, author_name, created_at, menu_items(name)")
    .eq("is_hidden", false)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    console.error(error);
    return <p>Sorry, we couldn&apos;t load the reviews. Please try again.</p>;
  }

  const reviews = (data ?? []) as unknown as PublicReview[];

  return (
    <main className="max-w-2xl">
      <h1 className="mb-4 text-xl md:text-2xl">What our customers say</h1>

      {reviews.length === 0 && (
        <p className="text-slate-500">
          No reviews yet. Be the first after your next order!
        </p>
      )}

      <ul className="space-y-3">
        {reviews.map((r) => (
          <li
            key={r.id}
            className="rounded-xl border text-slate-600 bg-white p-4 text-sm"
          >
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-medium">
                {r.menu_items?.name ?? "A dish we served"}
              </p>
              <span
                className="text-amber-500"
                role="img"
                aria-label={`${r.rating} out of 5 stars`}
              >
                {"★".repeat(r.rating)}
                <span className="text-slate-300">
                  {"★".repeat(5 - r.rating)}
                </span>
              </span>
            </div>
            {r.comment && <p className="mt-1">{r.comment}</p>}
            <p className="mt-2 text-xs text-slate-500">
              {r.author_name} ·{" "}
              {new Date(r.created_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
                timeZone: RESTAURANT_TZ,
              })}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
