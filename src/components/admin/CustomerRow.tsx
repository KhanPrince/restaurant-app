"use client";

import { useActionState } from "react";
import { setBlocked } from "@/src/app/admin/customers/actions";
import type { UpdateState } from "@/src/app/admin/menu/actions";

export type CustomerRowData = {
  id: string;
  phone: string;
  name: string | null;
  is_blocked: boolean;
  blocked_reason: string | null;
  created_at: string;
  orders: { count: number }[];
};

export default function CustomerRow({
  customer,
}: {
  customer: CustomerRowData;
}) {
  const [state, formAction, isPending] = useActionState<UpdateState, FormData>(
    setBlocked,
    null,
  );

  const label = customer.name
    ? `${customer.name} (${customer.phone})`
    : customer.phone;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const action = customer.is_blocked ? "Unblock" : "Block";
    if (!window.confirm(`${action} ${label}?`)) e.preventDefault();
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className=" w-full  grid items-center  grid-cols-2 md:grid-cols-4 gap-4 p-2 rounded-xl border-2 overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md"
    >
      <input type="hidden" name="id" value={customer.id} />
      {/* The value we want AFTER the click */}
      <input
        type="hidden"
        name="blocked"
        value={String(!customer.is_blocked)}
      />

      <div className=" ">
        <p className="font-medium">{customer.name ?? "No name yet"}</p>
        <p className="text-sm text-slate-500">{customer.phone}</p>
      </div>

      <p className="w-24 text-sm text-slate-600">
        {customer.orders[0]?.count ?? 0} orders
      </p>

      {customer.is_blocked ? (
        <p className="grow text-sm text-red-600">
          Blocked{customer.blocked_reason ? `: ${customer.blocked_reason}` : ""}
        </p>
      ) : (
        <input
          name="reason"
          placeholder="Reason (optional)"
          maxLength={200}
          className="grow rounded border p-1 text-sm"
        />
      )}

      <button
        disabled={isPending}
        className={`rounded-md cursor-pointer px-3 py-2 text-sm text-white disabled:opacity-50 ${
          customer.is_blocked ? "bg-green-700" : "bg-red-600"
        }`}
      >
        {isPending ? "Saving..." : customer.is_blocked ? "Unblock" : "Block"}
      </button>

      {state && (
        <p
          className={`w-full text-sm ${state.ok ? "text-green-700" : "text-red-600"}`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
