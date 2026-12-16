"use client";

import Image from "next/image";
import { useCart } from "@/src/lib/cart-context";
import { unitPrice } from "@/src/lib/pricing";
import { Topping } from "@/src/types";
import Link from "next/link";

type Item = {
  id: number;
  name: string;
  price: number;
  discount_percent: number;
  is_available: boolean;
  image_url: string | null;
};

export default function CartView({
  items,
  toppings,
}: {
  items: Item[];
  toppings: Topping[];
}) {
  const { lines, loaded, setQuantity, removeItem, clear } = useCart();

  if (!loaded) return <p>Loading your cart...</p>;
  if (lines.length === 0) return <p>Your cart is empty.</p>;

  const byId = new Map(items.map((i) => [i.id, i]));
  const toppingsById = new Map(toppings.map((t) => [t.id, t]));

  let total = 0;
  let hasProblems = false;

  const rows = lines.map((line) => {
    const item = byId.get(line.id);

    // Item was deleted from the menu
    if (!item) {
      hasProblems = true;
      return (
        <li key={line.key} className="flex items-center justify-between p-3">
          <span className="text-red-600 text-sm ">
            This item is no longer on the menu.
          </span>
          <button
            onClick={() => removeItem(line.key)}
            className="text-sm text-red-600"
          >
            Remove
          </button>
        </li>
      );
    }

    const chosen = line.toppingIds.map((id) => toppingsById.get(id));
    const toppingProblem = chosen.some((t) => !t || !t.is_available);

    // Item exists but is out of stock
    if (!item.is_available || toppingProblem) {
      hasProblems = true;
      return (
        <li key={line.key} className="flex items-center justify-between p-3">
          <span className="text-slate-600">
            {item.name}{" "}
            <span className="text-red-600 text-sm pl-1">
              {item.is_available
                ? "a chosen topping is unavailable"
                : "currently unavailable"}
            </span>
          </span>
          <button
            onClick={() => removeItem(line.key)}
            className="text-sm text-red-600 bg-red-100 px-2 rounded-xl"
          >
            Remove
          </button>
        </li>
      );
    }

    const extrasTotal = chosen.reduce((sum, t) => sum + (t?.price ?? 0), 0);
    const each = unitPrice(item.price, item.discount_percent) + extrasTotal;
    const lineTotal = each * line.quantity;
    total += lineTotal;

    return (
      <li key={line.key} className="flex items-center gap-3 p-1">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-gray-100 ">
          {item.image_url && (
            <Image
              src={item.image_url}
              alt={item.name}
              fill
              sizes="64px"
              className="object-cover"
            />
          )}
        </div>

        <div className="grow">
          <p className="font-medium text-slate-600 text-sm">{item.name}</p>
          {chosen.length > 0 && (
            <p className="text-xs text-slate-500">
              + {chosen.map((t) => t?.name).join(", ")}
            </p>
          )}
          <p className="text-xs text-slate-500">₹{each} each</p>
        </div>

        <div className="flex items-center gap-2 ">
          <button
            onClick={() => setQuantity(line.key, line.quantity - 1)}
            aria-label={`Decrease ${item.name}`}
            className="h-6 w-6 rounded-md text-slate-600 border border-slate-300"
          >
            −
          </button>
          <span className="w-6 text-slate-600  text-center">
            {line.quantity}
          </span>
          <button
            onClick={() => setQuantity(line.key, line.quantity + 1)}
            disabled={line.quantity >= 20}
            aria-label={`Increase ${item.name}`}
            className="h-6 w-6 rounded-md text-slate-600 border border-slate-300 disabled:opacity-40"
          >
            +
          </button>
        </div>

        <p className="w-20 text-center text-sm text-slate-600 font-semibold">
          ₹{lineTotal}
        </p>
      </li>
    );
  });

  return (
    <div
      className=" overflow-hidden bg-gray-300
    rounded-md max-w-2xl p-2"
    >
      <ul className="divide-y rounded-md border gap-1 bg-white">{rows}</ul>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={clear}
          className="text-sm border bg-white text-slate-600 px-3 py-1 rounded-md "
        >
          Clear cart
        </button>
        <span
          className="text-lg px-3 py-1 rounded-xl bg-white text-slate-600
         font-semibold"
        >
          Subtotal: ₹{total}
        </span>
      </div>

      {hasProblems && (
        <p className="mt-3 text-sm text-red-600 ">
          Remove the unavailable items above to continue.
        </p>
      )}

      {hasProblems || total === 0 ? (
        <button
          disabled
          className="mt-4 w-full rounded-md bg-blue-600 py-2 font-medium text-white disabled:bg-slate-400"
        >
          Proceed to checkout
        </button>
      ) : (
        <Link
          href="/dashboard/checkout"
          className="mt-4 w-full rounded-md bg-blue-600 py-2 font-medium text-white disabled:bg-slate-400 block text-center"
        >
          Proceed to checkout
        </Link>
      )}
    </div>
  );
}
