"use client";

import { useState } from "react";
import OrderCard, { type KitchenOrder } from "@/src/components/admin/OrderCard";
import type { OrderStatus } from "@/src/lib/order-status";

const COLUMNS: {
  key: string;
  tab: string; // short label for the mobile buttons
  title: string; // heading on large screens
  statuses: OrderStatus[];
}[] = [
  { key: "new", tab: "New", title: "New", statuses: ["pending"] },
  {
    key: "kitchen",
    tab: "In kitchen",
    title: "In the kitchen",
    statuses: ["accepted", "preparing"],
  },
  {
    key: "ready",
    tab: "Ready",
    title: "Ready",
    statuses: ["ready", "out_for_delivery"],
  },
];

export default function OrdersBoard({ orders }: { orders: KitchenOrder[] }) {
  const [tab, setTab] = useState("new");

  return (
    <div>
      {/* Mobile and tablet: three buttons. Hidden on large screens. */}
      <fieldset className="mb-4 lg:hidden">
        <legend className="sr-only">Order stage</legend>
        <div className="flex gap-2">
          {COLUMNS.map((col) => {
            const count = orders.filter((o) =>
              col.statuses.includes(o.status),
            ).length;
            const selected = tab === col.key;
            const needsAttention = col.key === "new" && count > 0 && !selected;

            return (
              <label
                key={col.key}
                className={`flex-1 cursor-pointer rounded-md border py-2 text-center text-sm ${
                  selected
                    ? "border-blue-600 bg-blue-50 font-medium"
                    : needsAttention
                      ? "border-red-500 text-red-600"
                      : ""
                }
                ${count > 0 ? "bg-white" : "bg-gray-300"}
                
                `}
              >
                <input
                  type="radio"
                  name="stage"
                  value={col.key}
                  checked={selected}
                  onChange={() => setTab(col.key)}
                  className="sr-only"
                />
                {col.tab} ({count})
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const colOrders = orders.filter((o) =>
            col.statuses.includes(o.status),
          );

          return (
            <section
              key={col.key}
              className={`${tab === col.key ? "block" : "hidden"} lg:block`}
            >
              <h2 className="mb-3 hidden font-medium lg:block">
                {col.title} ({colOrders.length})
              </h2>
              <div className="space-y-3">
                {colOrders.length === 0 && (
                  <p className="text-sm text-slate-400">Nothing here.</p>
                )}
                {colOrders.map((o) => (
                  <OrderCard key={o.id} order={o} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
