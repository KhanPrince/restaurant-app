"use client";

import { useState } from "react";
import MenuCard from "./MenuCard";
import type { Category, MenuItem, Topping } from "@/src/types";
import { AdjustmentsHorizontalIcon } from "@heroicons/react/24/outline";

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
  const visible =
    active === null ? items : items.filter((i) => i.category_id === active);

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-start">
      {/* Categories: Horizontal scrollable row on mobile, vertical sidebar on md/lg */}
      <aside className="flex shrink-0 flex-row gap-2 overflow-x-auto [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden md:sticky md:top-4 md:w-52 md:flex-col md:overflow-visible">
        <button
          type="button"
          onClick={() => setActive(null)}
          className={` flex flex-row items-center shrink-0 rounded-full border  py-2 px-3 text-sm transition  ${
            active === null
              ? "border-blue-600  bg-black text-white"
              : "hover:border-blue-600"
          }`}
        >
          <AdjustmentsHorizontalIcon className="h-6 w-auto" />
          All
        </button>

        {categories.map((c) => (
          <button
            type="button"
            key={c.id}
            onClick={() => setActive(c.id)}
            className={`shrink-0 rounded-full border px-3 py-2 text-sm transition  md:text-left ${
              active === c.id
                ? "border-blue-600 bg-black text-white"
                : "hover:border-blue-600"
            }`}
          >
            {c.name}
          </button>
        ))}
      </aside>

      {/* Menu Cards Grid */}
      <div className="flex-1">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <MenuCard
              key={item.id}
              item={item}
              toppings={toppingsByItem[item.id] ?? []}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
