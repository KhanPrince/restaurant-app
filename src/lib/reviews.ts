export type ParsedReview =
  | { ok: true; rating: number; comment: string | null }
  | { ok: false; message: string };

export function parseReview(
  rawRating: unknown,
  rawComment: unknown,
): ParsedReview {
  const rating = Number(rawRating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, message: "Please choose 1 to 5 stars." };
  }

  const comment = String(rawComment ?? "").trim();
  if (comment.length > 300) {
    return { ok: false, message: "Comments can be up to 300 characters." };
  }

  return { ok: true, rating, comment: comment === "" ? null : comment };
}

// Only a first name is ever shown publicly.
export function firstName(full: string): string {
  const first = full.trim().split(/\s+/)[0] ?? "";
  return first.slice(0, 20) || "Guest";
}
