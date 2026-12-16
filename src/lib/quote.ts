import "server-only";
import { supabaseAdmin } from "@/src/lib/supabase-admin";
import { unitPrice, DELIVERY_FEE } from "@/src/lib/pricing";

export type OrderType = "delivery" | "pickup" | "dine_in";

export type QuoteInput = {
  lines: { id: number; toppingIds: number[]; quantity: number }[];
  orderType: OrderType;
  promoCode: string;
  tip: number;
};

export type QuoteLine = {
  menuItemId: number;
  name: string;
  dishPrice: number; // after the dish's own discount
  toppings: { id: number; name: string; price: number }[];
  unitPrice: number; // dish + toppings
  quantity: number;
  lineTotal: number;
};

export type Quote =
  | {
      ok: true;
      lines: QuoteLine[];
      subtotal: number;
      discount: number;
      deliveryFee: number;
      tip: number;
      total: number;
      promoCode: string | null; // set only if the code was accepted
      promoError: string | null; // set if a code was typed but rejected
    }
  | { ok: false; error: string };

const ORDER_TYPES = ["delivery", "pickup", "dine_in"];

export async function computeQuote(input: QuoteInput): Promise<Quote> {
  // 1. The input comes from the browser, so check its shape first.
  const { lines, orderType } = input;

  if (!ORDER_TYPES.includes(orderType)) {
    return { ok: false, error: "Choose an order type." };
  }
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > 30) {
    return { ok: false, error: "Your cart is empty." };
  }

  const tip = Number(input.tip);
  if (!Number.isInteger(tip) || tip < 0 || tip > 2000) {
    return { ok: false, error: "Tip must be a whole amount from 0 to 2000." };
  }

  for (const l of lines) {
    if (
      !Number.isInteger(l.id) ||
      !Number.isInteger(l.quantity) ||
      l.quantity < 1 ||
      l.quantity > 20 ||
      !Array.isArray(l.toppingIds) ||
      l.toppingIds.length > 10 ||
      !l.toppingIds.every(Number.isInteger)
    ) {
      return { ok: false, error: "Your cart contains invalid items." };
    }
  }

  // 2. Load the real data from the database.
  const itemIds = [...new Set(lines.map((l) => l.id))];
  const toppingIds = [...new Set(lines.flatMap((l) => l.toppingIds))];

  const [itemsRes, linksRes, toppingsRes] = await Promise.all([
    supabaseAdmin
      .from("menu_items")
      .select("id, name, price, discount_percent, is_available")
      .in("id", itemIds),
    supabaseAdmin
      .from("menu_item_toppings")
      .select("menu_item_id, topping_id")
      .in("menu_item_id", itemIds),
    supabaseAdmin
      .from("toppings")
      .select("id, name, price, is_available")
      .in("id", toppingIds),
  ]);

  if (itemsRes.error || linksRes.error || toppingsRes.error) {
    console.error(itemsRes.error, linksRes.error, toppingsRes.error);
    return { ok: false, error: "Could not price your order. Try again." };
  }

  const itemsById = new Map((itemsRes.data ?? []).map((i) => [i.id, i]));
  const toppingsById = new Map((toppingsRes.data ?? []).map((t) => [t.id, t]));
  const allowed = new Set(
    (linksRes.data ?? []).map((l) => `${l.menu_item_id}:${l.topping_id}`),
  );

  // 3. Price every line from the database values, never the browser's.
  const quoteLines: QuoteLine[] = [];

  for (const line of lines) {
    const item = itemsById.get(line.id);
    if (!item) {
      return {
        ok: false,
        error: "An item in your cart is no longer on the menu.",
      };
    }
    if (!item.is_available) {
      return { ok: false, error: `${item.name} is currently unavailable.` };
    }

    const chosen: QuoteLine["toppings"] = [];
    for (const tid of new Set(line.toppingIds)) {
      const t = toppingsById.get(tid);
      // The topping must exist, be in stock, AND be offered on this dish.
      if (!t || !t.is_available || !allowed.has(`${item.id}:${tid}`)) {
        return {
          ok: false,
          error: `A topping on ${item.name} is not available.`,
        };
      }
      chosen.push({ id: t.id, name: t.name, price: Number(t.price) });
    }

    const dishPrice = unitPrice(Number(item.price), item.discount_percent);
    const each = dishPrice + chosen.reduce((sum, t) => sum + t.price, 0);

    quoteLines.push({
      menuItemId: item.id,
      name: item.name,
      dishPrice,
      toppings: chosen,
      unitPrice: each,
      quantity: line.quantity,
      lineTotal: each * line.quantity,
    });
  }

  const subtotal = quoteLines.reduce((sum, l) => sum + l.lineTotal, 0);

  // 4. Promo code
  let discount = 0;
  let promoCode: string | null = null;
  let promoError: string | null = null;

  const code = String(input.promoCode ?? "")
    .trim()
    .toUpperCase();
  if (code) {
    const { data: promo } = await supabaseAdmin
      .from("promo_codes")
      .select("*")
      .eq("code", code)
      .maybeSingle();

    if (!promo || !promo.is_active) {
      promoError = "That promo code isn't valid.";
    } else if (promo.expires_at && new Date(promo.expires_at) < new Date()) {
      promoError = "That promo code has expired.";
    } else if (promo.max_uses !== null && promo.used_count >= promo.max_uses) {
      promoError = "That promo code has been fully used.";
    } else if (subtotal < Number(promo.min_order)) {
      promoError = `This code needs an order of at least ₹${promo.min_order}.`;
    } else {
      promoCode = code;
      discount =
        promo.kind === "percent"
          ? Math.round((subtotal * Number(promo.value)) / 100)
          : Math.round(Number(promo.value));
    }
  }
  discount = Math.min(discount, subtotal); // never discount below zero

  // 5. Fees and total
  const deliveryFee = orderType === "delivery" ? DELIVERY_FEE : 0;
  const total = subtotal - discount + deliveryFee + tip;

  return {
    ok: true,
    lines: quoteLines,
    subtotal,
    discount,
    deliveryFee,
    tip,
    total,
    promoCode,
    promoError,
  };
}
