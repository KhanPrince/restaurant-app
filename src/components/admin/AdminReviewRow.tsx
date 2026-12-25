"use client";

import { useActionState } from "react";
import { setReviewHidden } from "@/src/app/admin/reviews/actions";
import type { UpdateState } from "@/src/app/admin/menu/actions";

export type AdminReview = {
  id: number;
  rating: number;
  comment: string | null;
  author_name: string;
  is_hidden: boolean;
  created_at: string;
  menu_items: { name: string } | null;
};

export default function AdminReviewRow({ review }: { review: AdminReview }) {
  const [state, formAction, isPending] = useActionState<UpdateState, FormData>(
    setReviewHidden,
    null,
  );

  return (
    <form
      action={formAction}
      className="flex flex-wrap items-start gap-3 p-3 text-sm"
    >
      <input type="hidden" name="id" value={review.id} />
      <input type="hidden" name="hidden" value={String(!review.is_hidden)} />

      <div className="min-w-48 grow">
        <p className="font-medium">
          {review.menu_items?.name ?? "Removed dish"}{" "}
          <span className="text-amber-500">{"★".repeat(review.rating)}</span>
          <span className="text-slate-300">
            {"★".repeat(5 - review.rating)}
          </span>
        </p>
        {review.comment && <p>{review.comment}</p>}
        <p className="text-xs text-slate-500">{review.author_name}</p>
      </div>

      {review.is_hidden && (
        <span className="rounded bg-red-100 px-2 py-0.5 text-xs text-red-800">
          hidden
        </span>
      )}

      <button
        disabled={isPending}
        className={`rounded-md px-3 py-2 text-white disabled:opacity-50 ${
          review.is_hidden ? "bg-green-700" : "bg-red-600"
        }`}
      >
        {isPending ? "Saving..." : review.is_hidden ? "Show" : "Hide"}
      </button>

      {state && !state.ok && (
        <p className="w-full text-red-600">{state.message}</p>
      )}
    </form>
  );
}
