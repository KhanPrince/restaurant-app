// Price of one item after discount, in whole rupees.
export function unitPrice(price: number, discountPercent: number): number {
  return Math.round((price * (100 - discountPercent)) / 100);
}
