// Turns what people type into the format the database expects, or null.
export function normalizePhone(input: string): string | null {
  const cleaned = input.replace(/[\s\-().]/g, "");

  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) return cleaned; // already +CC...
  if (/^[6-9]\d{9}$/.test(cleaned)) return `+91${cleaned}`; // 98765 43210
  if (/^0[6-9]\d{9}$/.test(cleaned)) return `+91${cleaned.slice(1)}`; // 098765...
  if (/^91[6-9]\d{9}$/.test(cleaned)) return `+${cleaned}`; // 9198765...

  return null;
}
