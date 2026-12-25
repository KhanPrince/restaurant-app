import { createClient } from "@/src/lib/supabase-server";
import AdminReviewRow, {
  type AdminReview,
} from "@/src/components/admin/AdminReviewRow";

export default async function AdminReviewsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select(
      "id, rating, comment, author_name, is_hidden, created_at, menu_items(name)",
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error(error);
    return <p>Could not load reviews.</p>;
  }

  const reviews = (data ?? []) as unknown as AdminReview[];

  return (
    <div>
      <h1 className="mb-4 text-xl">Reviews</h1>
      <ul className="max-w-3xl divide-y rounded-xl border text-slate-600 bg-white">
        {reviews.map((r) => (
          <li key={r.id}>
            <AdminReviewRow review={r} />
          </li>
        ))}
        {reviews.length === 0 && (
          <li className="p-3 text-sm text-slate-400">No reviews yet.</li>
        )}
      </ul>
    </div>
  );
}
