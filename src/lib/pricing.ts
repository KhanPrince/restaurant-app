// Price of one item after discount, in whole rupees.
export function unitPrice(price: number, discountPercent: number): number {
  return Math.round((price * (100 - discountPercent)) / 100);
}
export const DELIVERY_FEE = 40; // TEMP until delivery zones exist (Phase 7)
