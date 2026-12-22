"use client";

import { useActionState } from "react";
import { refundOrder } from "@/src/app/admin/orders/refund-actions";
import type { UpdateState } from "@/src/app/admin/menu/actions";

export type RefundOrder = {
  id: string;
  order_number: number;
  customer_name: string;
  phone: string;
  status: string;
  total: number;
};

export default function RefundRow({ order }: { order: RefundOrder }) {
  const [state, formAction, isPending] = useActionState<UpdateState, FormData>(
    refundOrder,
    null,
  );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (!window.confirm(`Refund ₹${order.total} to ${order.customer_name}?`)) {
      e.preventDefault();
    }
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className="flex flex-wrap items-center gap-3 p-3 text-sm"
    >
      <input type="hidden" name="id" value={order.id} />
      <span className="w-14 font-semibold">#{order.order_number}</span>
      <span className="grow ">
        {order.customer_name} ·{" "}
        <a href={`tel:${order.phone}`} className="underline">
          {order.phone}
        </a>{" "}
        · {order.status}
      </span>
      <span>₹{order.total}</span>
      <button
        disabled={isPending}
        className="rounded-xl bg-red-600 px-6 py-2 text-white disabled:opacity-50 hover:cursor-pointer"
      >
        {isPending ? "Refunding..." : "Refund"}
      </button>
      {state && !state.ok && (
        <p className="w-full text-red-600">{state.message}</p>
      )}
    </form>
  );
}
