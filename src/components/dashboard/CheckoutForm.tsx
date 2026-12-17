"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/src/lib/cart-context";
import { getQuote } from "@/src/app/dashboard/checkout/actions";
import type { OrderType, Quote } from "@/src/lib/quote";
import { useRouter } from "next/navigation";
import { placeOrder } from "@/src/app/dashboard/checkout/actions";

const TYPES: { value: OrderType; label: string }[] = [
  { value: "delivery", label: "Delivery" },
  { value: "pickup", label: "Pickup" },
  { value: "dine_in", label: "Dine-in" },
];
const TIP_PERCENTS = [0, 5, 10, 15];

export default function CheckoutForm({ phone }: { phone: string }) {
  const router = useRouter();
  const { lines, loaded, clear } = useCart();

  const [orderType, setOrderType] = useState<OrderType>("pickup");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [tableNumber, setTableNumber] = useState("");
  const [notes, setNotes] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [tip, setTip] = useState(0);

  const [quote, setQuote] = useState<Quote | null>(null);

  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState("");

  // Ask the server for prices whenever something that affects them changes.
  useEffect(() => {
    if (!loaded || lines.length === 0) return;

    let cancelled = false;
    getQuote({
      lines: lines.map(({ id, toppingIds, quantity }) => ({
        id,
        toppingIds,
        quantity,
      })),
      orderType,
      promoCode: appliedPromo,
      tip: 0, // the tip doesn't change any other price; added below
    }).then((result) => {
      if (!cancelled) setQuote(result);
    });

    return () => {
      cancelled = true; // ignore answers that arrive too late
    };
  }, [loaded, lines, orderType, appliedPromo]);

  if (!loaded) return <p>Loading...</p>;
  if (lines.length === 0) {
    return (
      <p>
        Your cart is empty.{" "}
        <Link href="/dashboard" className="underline">
          Back to the menu
        </Link>
      </p>
    );
  }

  const subtotal = quote?.ok ? quote.subtotal : 0;

  const detailsOk =
    name.trim().length >= 2 &&
    (orderType !== "delivery" || address.trim().length >= 5) &&
    (orderType !== "dine_in" || tableNumber.trim().length > 0);
  const promoOk = !(appliedPromo && quote?.ok && quote.promoError);
  const canPlace = !!quote?.ok && detailsOk && promoOk;

  async function handlePlace() {
    setPlacing(true);
    setPlaceError("");

    const result = await placeOrder({
      lines: lines.map(({ id, toppingIds, quantity }) => ({
        id,
        toppingIds,
        quantity,
      })),
      orderType,
      promoCode: appliedPromo,
      tip,
      name,
      address,
      tableNumber,
      notes,
    });

    if (result.ok) {
      router.push(`/dashboard/confirmation/${result.orderId}`);
      clear();
      return;
    }

    setPlaceError(result.error);
    setPlacing(false);
  }

  return (
    <div className="grid max-w-4xl gap-8 md:grid-cols-2">
      {/* ---------- left: details ---------- */}
      <div className="space-y-5">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Order type</legend>
          <div className="flex gap-2">
            {TYPES.map((t) => (
              <label
                key={t.value}
                className={`flex-1 cursor-pointer rounded-md border py-2 text-center text-sm ${
                  orderType === t.value
                    ? "border-blue-600 bg-blue-100 font-medium"
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name="orderType"
                  value={t.value}
                  checked={orderType === t.value}
                  onChange={() => setOrderType(t.value)}
                  className="sr-only"
                />
                {t.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="space-y-3">
          <p className="text-sm text-slate-600">Phone: {phone}</p>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            maxLength={60}
            className="w-full rounded border p-2"
          />
          {orderType === "delivery" && (
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Delivery address"
              maxLength={300}
              rows={2}
              className="w-full rounded border p-2"
            />
          )}
          {orderType === "dine_in" && (
            <input
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="Table number max-10"
              maxLength={10}
              className="w-full rounded border p-2"
            />
          )}
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes for the kitchen (optional)"
            maxLength={200}
            className="w-full rounded border p-2"
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">Promo code</p>
          <div className="flex gap-2">
            <input
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="e.g. WELCOME10"
              className="grow rounded border p-2 uppercase"
            />
            <button
              type="button"
              onClick={() => setAppliedPromo(promoInput.trim().toUpperCase())}
              className="rounded-md bg-blue-100  border border-blue-600 cursor-pointer px-3 text-sm"
            >
              Apply
            </button>
          </div>
          {appliedPromo &&
            quote?.ok &&
            (quote.promoCode || quote.promoError) && (
              <p
                className={`mt-1 text-sm  ${quote.promoError ? "text-red-600 " : "text-green-700 "}`}
              >
                {quote.promoError ??
                  `${quote.promoCode} applied: −₹${quote.discount}`}
              </p>
            )}
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">Tip</p>
          <div className="flex flex-wrap items-center gap-2">
            {TIP_PERCENTS.map((pct) => {
              const amount = Math.round((subtotal * pct) / 100);
              return (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setTip(amount)}
                  className={`rounded-md border cursor-pointer px-3 py-1 text-sm ${
                    tip === amount ? "border-blue-600 bg-blue-50" : ""
                  }`}
                >
                  {pct === 0 ? "No tip" : `${pct}% =₹${amount}`}
                </button>
              );
            })}
            <label className="flex items-center gap-1 text-sm">
              ₹
              <input
                type="number"
                min={0}
                max={2000}
                value={tip}
                onChange={(e) =>
                  setTip(
                    Math.max(
                      0,
                      Math.min(2000, Math.floor(Number(e.target.value) || 0)),
                    ),
                  )
                }
                className="w-20 rounded border p-1"
              />
            </label>
          </div>
        </div>
      </div>

      {/* ---------- right: summary ---------- */}
      <div className="h-fit rounded-xl border md:mt-8 bg-white p-4">
        <h2 className="mb-3 font-medium">Order summary</h2>

        {!quote && <p className="text-sm text-slate-500">Calculating...</p>}

        {quote && !quote.ok && (
          <div className="text-sm text-red-600">
            <p>{quote.error}</p>
            <Link href="/dashboard/order" className="underline">
              Fix your cart
            </Link>
          </div>
        )}

        {quote?.ok && (
          <>
            <ul className="space-y-2 text-sm">
              {quote.lines.map((l, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span>
                    {l.quantity} × {l.name}
                    {l.toppings.length > 0 && (
                      <span className="block text-xs text-slate-500">
                        + {l.toppings.map((t) => t.name).join(", ")}
                      </span>
                    )}
                  </span>
                  <span>₹{l.lineTotal}</span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-1 border-t pt-3 text-sm">
              <Row label="Subtotal" value={`₹${quote.subtotal}`} />
              {quote.discount > 0 && (
                <Row label="Promo discount" value={`−₹${quote.discount}`} />
              )}
              {quote.deliveryFee > 0 && (
                <Row label="Delivery fee" value={`₹${quote.deliveryFee}`} />
              )}
              {tip > 0 && <Row label="Tip" value={`₹${tip}`} />}
              <div className="flex justify-between pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd>₹{quote.total + tip}</dd>
              </div>
            </dl>
          </>
        )}

        {placeError && (
          <p className="mt-3 text-sm text-red-600">{placeError}</p>
        )}

        <button
          type="button"
          onClick={handlePlace}
          disabled={!canPlace || placing}
          className="mt-4 w-full rounded-md bg-blue-600 py-2 font-medium text-white disabled:bg-slate-400 cursor-pointer"
        >
          {placing ? "Placing order..." : "Place order"}
        </button>
        <p className="mt-2 text-xs text-slate-500">
          {canPlace
            ? "You'll pay in cash when you receive or collect your order."
            : "Fill in the details to continue."}
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
