"use client";

import Image from "next/image";
import type { MenuItem, Topping } from "@/src/types";
import { useCart } from "@/src/lib/cart-context";
import { unitPrice } from "@/src/lib/pricing";
import { useState, useEffect, useRef } from "react";
import { ShoppingBagIcon, ChevronDownIcon } from "@heroicons/react/24/outline";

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
  const baseFinalPrice = unitPrice(item.price, item.discount_percent);
  const { lines, addItem } = useCart();
  const inCart = lines
    .filter((l) => l.id === item.id)
    .reduce((sum, l) => sum + l.quantity, 0);

  const [selected, setSelected] = useState<number[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close toppings dropdown when clicking outside
  useEffect(() => {
    if (!dropdownOpen) return;

    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownOpen]);

  function toggleTopping(id: number) {
    setSelected((cur) =>
      cur.includes(id) ? cur.filter((t) => t !== id) : [...cur, id],
    );
  }

  function handleAdd() {
    addItem(item.id, selected);
    setDropdownOpen(false);
  }

  const extraCost = toppings
    .filter((t) => selected.includes(t.id))
    .reduce((sum, t) => sum + Number(t.price), 0);

  const displayPrice = baseFinalPrice + extraCost;

  return (
    <div
      className={`group flex h-full flex-col rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md ${
        !item.is_available ? "opacity-60" : ""
      }`}
    >
      {/* Image Header */}
      <div className="relative h-52 w-full overflow-hidden rounded-t-2xl bg-slate-100">
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
            No image available
          </div>
        )}

        {!item.is_available && (
          <span className="absolute top-3 left-3 rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white shadow-xs">
            Out of stock
          </span>
        )}

        {item.discount_percent > 0 && (
          <span className="absolute top-3 right-3 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white shadow-xs">
            {item.discount_percent}% OFF
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        {/* Title & Price */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-bold leading-snug text-slate-900">
            {item.name}
          </h3>
          <div className="shrink-0 text-right">
            <div className="text-base font-bold text-slate-900">
              ₹{displayPrice}
            </div>
            {item.discount_percent > 0 && (
              <div className="text-xs font-medium text-slate-400 line-through">
                ₹{item.price}
              </div>
            )}
          </div>
        </div>

        {/* Ingredients & Rating */}
        <div className="mt-1.5 flex items-start justify-between gap-2 text-xs">
          <p className="line-clamp-2 text-slate-500">
            {item.ingredients.join(", ")}
          </p>
          {item.rating_count > 0 && (
            <div className="inline-flex shrink-0 items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 font-medium text-amber-800">
              <span className="text-amber-500">★</span>
              <span>{item.rating_avg}</span>
              <span className="text-amber-600/80">({item.rating_count})</span>
            </div>
          )}
        </div>

        {/* Dietary & Spice Tags */}
        {(item.tags.length > 0 || item.spice_level > 0) && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.tags.map((t) => (
              <span
                key={t}
                className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
              >
                {TAG_LABELS[t] ?? t}
              </span>
            ))}
            {item.spice_level > 0 && (
              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs">
                {"🌶️".repeat(item.spice_level)}
              </span>
            )}
          </div>
        )}

        {/* Bottom Controls: Floating Toppings Dropdown + Add to Cart Button */}
        <div className="mt-auto space-y-2.5 pt-4">
          {toppings.length > 0 && item.is_available && (
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                aria-expanded={dropdownOpen}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-xs font-medium text-blue-600 transition hover:border-blue-600 hover:bg-white"
              >
                <span className="truncate">
                  {selected.length > 0
                    ? `Extra toppings (${selected.length} selected)`
                    : "Extra toppings"}
                </span>
                <ChevronDownIcon
                  className={`h-4 w-4 shrink-0  transition-transform duration-200 ${
                    dropdownOpen ? "rotate-180 " : ""
                  }`}
                />
              </button>

              {/* Floating Menu: Opens upward inside card without altering card height */}
              {dropdownOpen && (
                <div className="absolute right-0 bottom-full left-0 z-20 mb-1.5 max-h-44 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="space-y-1">
                    {toppings.map((t) => (
                      <label
                        key={t.id}
                        className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs text-slate-700 transition hover:bg-blue-50/70"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <input
                            type="checkbox"
                            checked={selected.includes(t.id)}
                            onChange={() => toggleTopping(t.id)}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="truncate">{t.name}</span>
                        </span>
                        <span className="shrink-0 font-semibold text-slate-600">
                          +₹{t.price}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Outlined Blue Button -> Solid Blue with White Text on Hover */}
          <button
            type="button"
            disabled={!item.is_available}
            onClick={handleAdd}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-600 bg-white py-2.5 text-sm font-semibold text-blue-600 transition-colors duration-200 hover:cursor-pointer hover:bg-blue-600 hover:text-white disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-100 disabled:text-slate-400"
          >
            <ShoppingBagIcon className="h-4 w-4" />
            <span>
              {!item.is_available
                ? "Unavailable"
                : inCart > 0
                  ? `Add another (${inCart} in cart)`
                  : "Add to cart"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
