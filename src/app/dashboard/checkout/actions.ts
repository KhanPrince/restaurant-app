"use server";

import { computeQuote, type Quote, type QuoteInput } from "@/src/lib/quote";

export async function getQuote(input: QuoteInput): Promise<Quote> {
  return computeQuote(input);
}
