"use client";

import { useState } from "react";
import MenuCard from "./MenuCard";
import type { Category, MenuItem, Topping } from "@/src/types";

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
    <div>
      <div className="mb-6 flex flex-row overflow-x-auto gap-2 scrollbar-width:none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <button
          onClick={() => setActive(null)}
          className={`rounded-full border px-4 py-1 text-sm ${active === null ? "bg-black text-white" : ""}`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setActive(c.id)}
            className={`rounded-full border px-4 py-1 text-sm ${active === c.id ? "bg-black text-white" : ""}`}
          >
            {c.name}
          </button>
        ))}
      </div>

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
  );
}
