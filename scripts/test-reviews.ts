import assert from "node:assert/strict";
import { firstName, parseReview } from "../src/lib/reviews";

// Ratings: boundaries on both ends
assert.equal(parseReview("1", "").ok, true);
assert.equal(parseReview("5", "").ok, true);
assert.equal(parseReview("0", "").ok, false);
assert.equal(parseReview("6", "").ok, false);
assert.equal(parseReview("2.5", "").ok, false);
assert.equal(parseReview("abc", "").ok, false);
assert.equal(parseReview(null, "").ok, false);
assert.equal(parseReview("", "").ok, false);

// Comments: trimmed, empty becomes null, boundary at 300
const a = parseReview("4", "  Great food!  ");
assert.ok(a.ok && a.comment === "Great food!" && a.rating === 4);
const b = parseReview("4", "   ");
assert.ok(b.ok && b.comment === null);
assert.equal(parseReview("4", "x".repeat(300)).ok, true);
assert.equal(parseReview("4", "x".repeat(301)).ok, false);

// Names
assert.equal(firstName("  Khan   Prince "), "Khan");
assert.equal(firstName(""), "Guest");
assert.equal(firstName("A".repeat(50)).length, 20);

console.log("All review tests passed ✓");
