"use client";

import { useActionState } from "react";
import {
  setItemToppings,
  type UpdateState,
} from "@/src/app/admin/menu/actions";
import type { Topping } from "@/src/types";

export default function ItemToppingsForm({
  itemId,
  toppings,
  selectedIds,
}: {
  itemId: number;
  toppings: Topping[];
  selectedIds: number[];
}) {
  const [state, formAction, isPending] = useActionState<UpdateState, FormData>(
    setItemToppings,
    null,
  );

  return (
    <details className="border-t p-3">
      <summary className="cursor-pointer text-sm font-medium">
        Toppings ({selectedIds.length})
      </summary>

      <form action={formAction} className="mt-3 space-y-2">
        <input type="hidden" name="menu_item_id" value={itemId} />

        {toppings.length === 0 && (
          <p className="text-sm text-slate-500">No toppings created yet.</p>
        )}

        {toppings.map((t) => (
          <label
            key={t.id}
            className="flex items-center gap-2 text-sm border-b-2  border-slate-200   shadow-sm transition hover:shadow-md"
          >
            <input
              type="checkbox"
              name="topping_id"
              value={t.id}
              defaultChecked={selectedIds.includes(t.id)}
            />
            {t.name} (+₹{t.price})
          </label>
        ))}

        <button
          disabled={isPending}
          className="rounded-xl bg-blue-600 px-3 py-1 text-sm text-white hover:cursor-pointer disabled:opacity-50"
        >
          {isPending ? "Saving..." : "Save toppings"}
        </button>

        {state && (
          <p
            className={`text-sm ${state.ok ? "text-green-700" : "text-red-600"}`}
          >
            {state.message}
          </p>
        )}
      </form>
    </details>
  );
}
