"use client";
import Image from "next/image";
import type { MenuItem, Topping } from "@/src/types";
import { useCart } from "@/src/lib/cart-context";
import { unitPrice } from "@/src/lib/pricing";
import { useState } from "react";

const TAG_LABELS: Record<string, string> = {
  veg: "🟢 Veg",
  halal: "Halal",
  gluten_free: "Gluten free",
};

export default function MenuCard({
  item,
  toppings,
}: {
  item: MenuItem;
  toppings: Topping[];
}) {
  const finalPrice = unitPrice(item.price, item.discount_percent);
  const { lines, addItem } = useCart();
  const inCart = lines
    .filter((l) => l.id === item.id)
    .reduce((sum, l) => sum + l.quantity, 0);

  const [selected, setSelected] = useState<number[]>([]);

  function toggleTopping(id: number) {
    setSelected((cur) =>
      cur.includes(id) ? cur.filter((t) => t !== id) : [...cur, id],
    );
  }

  function handleAdd() {
    addItem(item.id, selected);
    setSelected([]); // reset the checkboxes after adding
  }
  return (
    <div
      className={`rounded-xl aspect-auto border border-slate-800 bg-white shadow-sm overflow-hidden ${!item.is_available ? "opacity-50" : ""}`}
    >
      {/* image , available, discount% */}
      <div className="relative h-60    bg-gray-100 overflow-hidden  border-2 border-slate-600 rounded-t-xl">
        {item.image_url && (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            className=" aspect-4/3 h-full w-full object-cover object-center"
            sizes="(max-width: 768px) "
          />
        )}
        {!item.is_available && (
          <span className="absolute top-2 left-2 rounded-xl opacity-100 bg-red-600 px-2 py-1 text-xs text-white">
            Out of stock
          </span>
        )}
        {item.discount_percent > 0 && (
          <span className="absolute top-2 right-2 rounded-xl bg-green-600 px-2 py-1 text-xs text-white">
            {item.discount_percent}% OFF
          </span>
        )}
      </div>

      <div className="p-4 space-y-2">
        {/* item name , price and discount if any */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-700">{item.name}</h3>
          <div className="text-right">
            <div className="font-semibold text-slate-700">
              ₹{finalPrice.toFixed(0)}
            </div>
            {item.discount_percent > 0 && (
              <div className="text-xs text-red-600 line-through">
                ₹{item.price}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-xs text-slate-500">
            {item.ingredients.join(", ")}
          </span>
          <div className="inline-flex items-center gap-1 whitespace-nowrap">
            <span className="text-yellow-500">★ {item.rating_avg}</span>
            <span className="text-gray-400">({item.rating_count})</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-1">
          {item.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-gray-200 px-2  text-xs text-slate-700"
            >
              {TAG_LABELS[t] ?? t}
            </span>
          ))}
          {item.spice_level > 0 && (
            <span className="rounded-full bg-gray-200 text-xs">
              {"🌶️".repeat(item.spice_level)}
            </span>
          )}
        </div>
        {toppings.length > 0 && item.is_available && (
          <fieldset className="space-y-1 pt-1">
            <legend className="text-xs font-medium text-slate-600">
              Extra toppings
            </legend>
            <div className="gap-x-8 gap-y-1 grid grid-cols-2 ">
              {toppings.map((t) => (
                <label
                  key={t.id}
                  className="flex items-center justify-between text-xs text-slate-700"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selected.includes(t.id)}
                      onChange={() => toggleTopping(t.id)}
                    />
                    {t.name}
                  </span>
                  <span>+ ₹{t.price}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <button
          type="button"
          disabled={!item.is_available}
          onClick={handleAdd}
          className="mt-2 w-full rounded-md bg-blue-600 py-2 text-sm font-medium text-white hover:cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {!item.is_available
            ? "Unavailable"
            : inCart > 0
              ? `Add another (${inCart} in cart)`
              : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
