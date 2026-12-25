"use client";

import { useActionState, useState } from "react";
import {
  submitReview,
  type ReviewState,
} from "@/src/app/dashboard/confirmation/[id]/actions";

export default function ReviewForm({
  orderId,
  itemId,
  itemName,
  existing,
}: {
  orderId: string;
  itemId: number;
  itemName: string;
  existing: { rating: number; comment: string | null } | null;
}) {
  const [state, formAction, isPending] = useActionState<ReviewState, FormData>(
    submitReview,
    null,
  );
  const [rating, setRating] = useState(existing?.rating ?? 0);

  return (
    <form
      action={formAction}
      className="space-y-2 rounded-lg border bg-white p-3"
    >
      <input type="hidden" name="order_id" value={orderId} />
      <input type="hidden" name="menu_item_id" value={itemId} />
      <input type="hidden" name="rating" value={rating} />

      <p className="font-medium">{itemName}</p>

      <div
        role="group"
        aria-label={`Rating for ${itemName}`}
        className="flex gap-1"
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
            aria-pressed={rating === n}
            onClick={() => setRating(n)}
            className={`text-3xl leading-none ${
              n <= rating ? "text-amber-500" : "text-slate-300"
            }`}
          >
            ★
          </button>
        ))}
      </div>

      <textarea
        name="comment"
        defaultValue={existing?.comment ?? ""}
        placeholder="Tell us what you thought (optional)"
        rows={2}
        maxLength={300}
        className="w-full rounded border p-2 text-sm"
      />

      <button
        disabled={isPending || rating === 0}
        className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50"
      >
        {isPending ? "Saving..." : existing ? "Update review" : "Submit review"}
      </button>

      {state && (
        <p
          className={`text-sm ${state.ok ? "text-green-700" : "text-red-600"}`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
