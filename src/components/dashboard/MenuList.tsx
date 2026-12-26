"use client";

import { useState } from "react";
import MenuCard from "./MenuCard";
import type { Category, MenuItem, Topping } from "@/src/types";
import {
  AdjustmentsHorizontalIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  TagIcon,
} from "@heroicons/react/24/outline";

export default function MenuList({
  categories,
  items,
  toppingsByItem,
}: {
  categories: Category[];
  items: MenuItem[];
  toppingsByItem: Record<number, Topping[]>;
}) {
  const [active, setActive] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [offersOnly, setOffersOnly] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();

  const visible = items.filter((item) => {
    const matchesCategory = active === null || item.category_id === active;
    if (!matchesCategory) return false;

    if (vegOnly && !item.tags.includes("veg")) return false;
    if (offersOnly && Number(item.discount_percent) <= 0) return false;

    if (!normalizedQuery) return true;

    const matchesName = item.name.toLowerCase().includes(normalizedQuery);
    const matchesIngredient = item.ingredients.some((ing) =>
      ing.toLowerCase().includes(normalizedQuery),
    );
    return matchesName || matchesIngredient;
  });

  const vegCount = items.filter((i) => i.tags.includes("veg")).length;
  const offersCount = items.filter(
    (i) => Number(i.discount_percent) > 0,
  ).length;

  const hasActiveFilters =
    active !== null || normalizedQuery !== "" || vegOnly || offersOnly;

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-stretch">
      {/* Unified Filters Sidebar: Horizontal scrollable row on mobile, full-height sidebar on md/lg */}
      <aside className="flex shrink-0 flex-row items-center gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:min-h-[calc(100dvh-6rem)] md:w-56 md:flex-col md:items-stretch md:overflow-visible md:rounded-2xl md:border md:border-slate-200/80 md:bg-white md:p-4 md:shadow-xs">
        <div className="flex w-full flex-row items-center gap-2 md:sticky md:top-20 md:flex-col md:items-stretch">
          {/* Filter Header */}
          <div className="flex shrink-0 items-center justify-between text-slate-800 md:mb-2 md:border-b md:border-slate-100 md:pb-2.5">
            <div className="flex items-center gap-2">
              <AdjustmentsHorizontalIcon className="h-5 w-5 text-blue-600" />
              <span className="hidden text-sm font-bold tracking-tight md:inline">
                Filters
              </span>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActive(null);
                  setVegOnly(false);
                  setOffersOnly(false);
                }}
                className="hidden text-xs font-medium text-blue-600 hover:underline md:inline"
              >
                Reset
              </button>
            )}
          </div>

          {/* Quick Filters: Veg Only & Offers Only */}
          <div className="flex shrink-0 flex-row items-center gap-2 md:mb-3 md:flex-col md:items-stretch md:border-b md:border-slate-100 md:pb-3">
            <span className="hidden px-1 text-[11px] font-bold tracking-wider text-slate-400 uppercase md:block">
              Dietary & Deals
            </span>

            <button
              type="button"
              onClick={() => setVegOnly((v) => !v)}
              aria-pressed={vegOnly}
              className={`flex shrink-0 items-center justify-between rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 md:w-full md:rounded-xl md:px-3.5 md:py-2.5 ${
                vegOnly
                  ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-700 hover:border-emerald-600 hover:text-emerald-700 md:border-transparent md:bg-transparent md:hover:bg-emerald-50/70"
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    vegOnly ? "bg-white" : "bg-emerald-500"
                  }`}
                />
                <span>Veg</span>
              </span>
              <span
                className={`ml-2 hidden rounded-full px-2 py-0.5 text-xs md:inline-block ${
                  vegOnly
                    ? "bg-emerald-500 text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {vegCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setOffersOnly((o) => !o)}
              aria-pressed={offersOnly}
              className={`flex shrink-0 items-center justify-between rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 md:w-full md:rounded-xl md:px-3.5 md:py-2.5 ${
                offersOnly
                  ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600 md:border-transparent md:bg-transparent md:hover:bg-blue-50/70"
              }`}
            >
              <span className="flex items-center gap-2">
                <TagIcon className="h-4 w-4 shrink-0" />
                <span>Offers</span>
              </span>
              <span
                className={`ml-2 hidden rounded-full px-2 py-0.5 text-xs md:inline-block ${
                  offersOnly
                    ? "bg-blue-500 text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {offersCount}
              </span>
            </button>
          </div>

          {/* Categories Section */}
          <span className="hidden px-1 text-[11px] font-bold tracking-wider text-slate-400 uppercase md:block">
            Categories
          </span>

          {/* "All" Button */}
          <button
            type="button"
            onClick={() => setActive(null)}
            className={`flex shrink-0 items-center justify-between rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 md:w-full md:rounded-xl md:px-3.5 md:py-2.5 ${
              active === null
                ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                : "border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600 md:border-transparent md:bg-transparent md:hover:bg-blue-50/70"
            }`}
          >
            <span>All</span>
            <span
              className={`ml-2 hidden rounded-full px-2 py-0.5 text-xs md:inline-block ${
                active === null
                  ? "bg-blue-500 text-white"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {items.length}
            </span>
          </button>

          {/* Individual Category Buttons */}
          {categories.map((c) => {
            const count = items.filter((i) => i.category_id === c.id).length;
            const isSelected = active === c.id;

            return (
              <button
                type="button"
                key={c.id}
                onClick={() => setActive(c.id)}
                className={`flex shrink-0 items-center justify-between rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 md:w-full md:rounded-xl md:px-3.5 md:py-2.5 md:text-left ${
                  isSelected
                    ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600 md:border-transparent md:bg-transparent md:hover:bg-blue-50/70"
                }`}
              >
                <span className="truncate">{c.name}</span>
                <span
                  className={`ml-2 hidden rounded-full px-2 py-0.5 text-xs md:inline-block ${
                    isSelected
                      ? "bg-blue-500 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Search Bar & Menu Cards Grid */}
      <div className="flex-1">
        {/* Full-Width Search Input */}
        <div className="relative mb-6">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dishes or ingredients..."
            aria-label="Search menu items"
            className="w-full rounded-xl border border-slate-200/90 bg-white py-2.5 pr-10 pl-10 text-sm text-slate-900 shadow-xs transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Cards Grid or Empty Filter State */}
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            <p>No dishes match your selected filters.</p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActive(null);
                  setVegOnly(false);
                  setOffersOnly(false);
                }}
                className="mt-3 rounded-lg border border-blue-600 px-3.5 py-1.5 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-600 hover:text-white"
              >
                Reset all filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                toppings={toppingsByItem[item.id] ?? []}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
