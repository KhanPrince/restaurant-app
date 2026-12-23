"use client";

import { MapPinIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/src/lib/cart-context";
import type { OrderType, Quote } from "@/src/lib/quote";
import { useRouter } from "next/navigation";
import {
  getQuote,
  placeOrder,
  verifyPayment,
  type PaymentMethod,
  type PaymentSession,
} from "@/src/app/dashboard/checkout/actions";
import { loadRazorpay } from "@/src/lib/razorpay-client";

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

  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  // razorpay
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [session, setSession] = useState<{
    orderId: string;
    payment: PaymentSession;
  } | null>(null);
  const [verifying, setVerifying] = useState(false);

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
      location,
      promoCode: appliedPromo,
      tip: 0, // the tip doesn't change any other price; added below
    })
      .then((result) => {
        if (!cancelled) setQuote(result);
      })
      .catch(() => {
        if (!cancelled) {
          setQuote({
            ok: false,
            error:
              "We couldn't calculate your total. Check your connection and try again.",
          });
        }
      });

    return () => {
      cancelled = true; // ignore answers that arrive too late
    };
  }, [loaded, lines, orderType, appliedPromo, location]);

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
    (orderType !== "delivery" ||
      (address.trim().length >= 5 && location !== null)) &&
    (orderType !== "dine_in" || tableNumber.trim().length > 0);
  const promoOk = !(appliedPromo && quote?.ok && quote.promoError);
  const deliveryOk = !(quote?.ok && quote.deliveryProblem);
  const closedOk = !(quote?.ok && quote.closedReason);
  const canPlace =
    !!quote?.ok && detailsOk && promoOk && deliveryOk && closedOk;

  async function openCheckout(orderId: string, payment: PaymentSession) {
    const ready = await loadRazorpay();
    if (!ready || !window.Razorpay) {
      setPlaceError(
        "Could not load the payment window. Check your connection.",
      );
      setPlacing(false);
      return;
    }

    const rzp = new window.Razorpay({
      key: payment.keyId,
      amount: payment.amount,
      currency: "INR",
      name: "My Restaurant",
      description: "Food order",
      order_id: payment.razorpayOrderId,
      prefill: { name, contact: phone },
      handler: async (response) => {
        setVerifying(true);
        const res = await verifyPayment({
          orderId,
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
        });
        if (res.ok) {
          router.push(`/dashboard/confirmation/${orderId}`);
          clear();
        } else {
          setPlaceError(res.error);
          setVerifying(false);
          setPlacing(false);
        }
      },
      modal: {
        ondismiss: () => setPlacing(false), // closed without paying
      },
    });

    rzp.on("payment.failed", (r) => setPlaceError(r.error.description));
    setPlaceError("");
    rzp.open();
  }

  function shareLocation() {
    if (!("geolocation" in navigator)) {
      setLocationError(
        "Your browser can't share its location. Please choose pickup.",
      );
      return;
    }
    setLocating(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        setLocationError(
          err.code === err.PERMISSION_DENIED
            ? "Location permission was denied. Allow it in your browser settings, or choose pickup."
            : err.code === err.TIMEOUT
              ? "Finding your location took too long. Please try again."
              : "We couldn't find your location. Try again, or choose pickup.",
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  }

  async function handlePlace() {
    setPlacing(true);
    setPlaceError("");

    try {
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
        paymentMethod,
        location,
      });

      if (!result.ok) {
        setPlaceError(result.error);
        setPlacing(false);
        return;
      }

      if (result.payment) {
        setSession({ orderId: result.orderId, payment: result.payment });
        await openCheckout(result.orderId, result.payment);
        return;
      }

      router.push(`/dashboard/confirmation/${result.orderId}`);
      clear();
    } catch {
      setPlaceError("Something went wrong. Please try again.");
      setPlacing(false);
    }
  }
  return (
    <div className="grid max-w-4xl gap-8 md:grid-cols-2">
      {/* ---------- left: details ---------- */}
      <div className="flex flex-col gap-4">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Order Type</legend>
          <div className="flex gap-2">
            {TYPES.map((t) => (
              <label
                key={t.value}
                className={`flex-1 cursor-pointer rounded-md border py-2 text-center text-sm ${
                  orderType === t.value
                    ? "border-blue-600 bg-blue-50 font-medium"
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

        <div className="flex flex-col gap-2">
          <p className="text-sm text-slate-600">Phone: {phone}</p>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            maxLength={60}
            className="w-full rounded border p-1"
          />
          {orderType === "delivery" && (
            <div>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Delivery address"
                maxLength={300}
                rows={2}
                className="w-full rounded border p-1"
              />
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={shareLocation}
                  disabled={locating}
                  className="w-full rounded-md border hover:cursor-pointer text-base disabled:opacity-50"
                >
                  <span className=" flex flex-row justify-center-safe items-center text-sm">
                    <MapPinIcon className="h-8 w-4 mr-2" />
                    {locating
                      ? "Finding your location..."
                      : location
                        ? "Location shared ✓ (tap to update)"
                        : "Use my current location"}
                  </span>
                </button>
                {locationError && (
                  <p className="text-sm text-red-600">{locationError}</p>
                )}
                {quote?.ok && quote.deliveryProblem && location && (
                  <p className="text-sm text-red-600">
                    {quote.deliveryProblem}
                  </p>
                )}
                {quote?.ok &&
                  !quote.deliveryProblem &&
                  quote.distanceKm !== null && (
                    <p className="text-sm text-green-700">
                      {quote.deliveryZone}, {quote.distanceKm.toFixed(1)} km
                      away
                    </p>
                  )}
              </div>
            </div>
          )}
          {orderType === "dine_in" && (
            <input
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="Table number max-10"
              maxLength={10}
              className="w-full rounded border p-1"
            />
          )}
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes for the kitchen (optional)"
            maxLength={200}
            className="w-full rounded border p-1"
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
          <div className="flex flex-wrap items-center gap-2 ">
            {TIP_PERCENTS.map((pct) => {
              const amount = Math.round((subtotal * pct) / 100);
              return (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setTip(amount)}
                  className={`rounded-md border cursor-pointer px-2 py-1 text-sm ${
                    tip === amount ? "border-blue-600 bg-blue-50" : ""
                  }`}
                >
                  {pct === 0 ? "No tip" : `${pct}% = ₹${amount}`}
                </button>
              );
            })}
            <label className="flex items-center gap-1 text-sm">
              Tip Selected by You ₹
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
        {/* new payment block */}
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Payment</legend>
          <div className="flex gap-2">
            {(
              [
                { value: "cod", label: "Cash" },
                { value: "online", label: "Pay online" },
              ] as const
            ).map((m) => (
              <label
                key={m.value}
                className={`flex-1 cursor-pointer rounded-md border py-2 text-center text-base ${
                  paymentMethod === m.value
                    ? "border-blue-600 bg-blue-50 font-medium"
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={m.value}
                  checked={paymentMethod === m.value}
                  onChange={() => setPaymentMethod(m.value)}
                  className="sr-only"
                />
                {m.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {/* ---------- right: summary ---------- */}
      <div className="h-fit rounded-xl border md:mt-8 bg-white p-4">
        <h2 className="mb-3 font-medium">Order summary</h2>
        {quote?.ok && quote.closedReason && (
          <p className="mb-3 rounded border border-yellow-400 bg-yellow-50 p-2 text-sm">
            {quote.closedReason}
          </p>
        )}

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
            <ul className="grid list-none grid-cols-1 gap-2 p-0 text-sm">
              {quote.lines.map((l, i) => (
                <li
                  key={i}
                  className="flex justify-between gap-3  border-b-2 overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md"
                >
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

            <dl className="mt-4  pt-3 text-sm">
              <Row label="Subtotal" value={`₹${quote.subtotal}`} />
              {quote.discount > 0 && (
                <Row label="Promo discount" value={`−₹${quote.discount}`} />
              )}
              {orderType === "delivery" && !quote.deliveryProblem && (
                <Row
                  label={`Delivery${quote.deliveryZone ? ` (${quote.deliveryZone})` : ""}`}
                  value={
                    quote.deliveryFee > 0 ? `₹${quote.deliveryFee}` : "Free"
                  }
                />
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

        {session ? (
          <div className="mt-4 rounded-md border border-yellow-400 bg-yellow-50 p-3 text-sm">
            <p className="mb-2">Your payment isn&apos;t complete yet.</p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={placing || verifying}
                onClick={() => {
                  setPlacing(true);
                  openCheckout(session.orderId, session.payment);
                }}
                className="flex-1 cursor-pointer rounded-md bg-blue-600 py-3 text-white disabled:opacity-50"
              >
                {verifying ? "Confirming payment..." : "Pay now"}
              </button>
              <button
                type="button"
                disabled={verifying}
                onClick={() => setSession(null)}
                className="rounded-md cursor-pointer border px-3"
              >
                Edit order
              </button>
            </div>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={handlePlace}
              disabled={!canPlace || placing}
              className="mt-4 w-full rounded-md bg-blue-600 py-3 font-medium text-white disabled:bg-slate-400 cursor-pointer"
            >
              {placing
                ? "Please wait..."
                : paymentMethod === "online"
                  ? "Pay online"
                  : "Place order"}
            </button>
            <p className="mt-2 text-xs text-slate-500">
              {!canPlace
                ? "Fill in the details to continue."
                : paymentMethod === "online"
                  ? "You'll pay securely with UPI, card or netbanking."
                  : "You'll pay in cash when you receive or collect your order."}
            </p>
          </>
        )}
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
