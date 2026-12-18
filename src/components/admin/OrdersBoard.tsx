"use client";

import { SpeakerWaveIcon, SpeakerXMarkIcon } from "@heroicons/react/24/outline";
import OrderCard, { type KitchenOrder } from "@/src/components/admin/OrderCard";
import type { OrderStatus } from "@/src/lib/order-status";
import { useLiveOrders } from "@/src/lib/use-live-orders";
import { useEffect, useRef, useState } from "react";
import { useOrderAlert } from "@/src/lib/use-order-alert";
import { useWakeLock } from "@/src/lib/use-wake-lock";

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
  const live = useLiveOrders();
  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const sound = useOrderAlert(pendingCount);
  const wake = useWakeLock(sound.enabled);

  // Show the waiting count in the browser tab's title.
  const baseTitle = useRef("");
  useEffect(() => {
    baseTitle.current = document.title;
    return () => {
      document.title = baseTitle.current;
    };
  }, []);
  useEffect(() => {
    document.title =
      pendingCount > 0
        ? `(${pendingCount}) New orders`
        : baseTitle.current || "Orders";
  }, [pendingCount]);

  return (
    <div>
      {wake.supported && (
        <span className="text-xs text-slate-600">
          {wake.held ? "Screen stays awake" : "Screen may go to sleep"}
        </span>
      )}
      <div
        className={`mb-3 flex flex-wrap items-center gap-3 rounded-md border p-3 text-sm ${
          sound.enabled
            ? "border-green-300 bg-green-50"
            : "border-yellow-400 bg-yellow-50"
        }`}
      >
        <span className="font-medium ">Sound alerts: </span>
        {sound.enabled ? (
          <button
            type="button"
            onClick={sound.stop}
            className="rounded-2xl  bg-blue-600 text-white p-2"
          >
            <SpeakerWaveIcon className="h-4 w-4" />
            <legend className="sr-only">off</legend>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={sound.start}
              className="rounded-2xl bg-blue-600 p-2 text-white"
            >
              <SpeakerXMarkIcon className="h-4 w-4" />
              <legend className="sr-only">on</legend>
            </button>
          </>
        )}
      </div>
      <p className="mb-3 flex items-center gap-2 text-xs text-slate-500">
        <span
          className={`h-2 w-2 rounded-full ${
            live === "live"
              ? "bg-green-500"
              : live === "connecting"
                ? "bg-yellow-400"
                : "bg-red-500"
          }`}
        />
        {live === "live"
          ? "Live"
          : live === "connecting"
            ? "Connecting..."
            : "Offline"}
      </p>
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
                className={`flex-1 cursor-pointer rounded-md border py-2 text-center text-base ${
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
