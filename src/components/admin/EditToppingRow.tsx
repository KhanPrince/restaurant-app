"use client";

import { useActionState } from "react";
import { updateTopping } from "@/src/app/admin/toppings/actions";
import type { UpdateState } from "@/src/app/admin/menu/actions";
import type { Topping } from "@/src/types";

export default function EditToppingRow({ topping }: { topping: Topping }) {
  const [state, formAction, isPending] = useActionState<UpdateState, FormData>(
    updateTopping,
    null,
  );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const data = new FormData(e.currentTarget);
    const ok = window.confirm(
      `Update "${topping.name}"?\n\nPrice: ₹${data.get("price")}\nIn stock: ${data.get("is_available") === "on" ? "yes" : "no"}`,
    );
    if (!ok) e.preventDefault();
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className="grid grid-cols-2 items-center gap-2 lg:grid-cols-4 p-3 text-slate-600"
    >
      <div className="font-medium">
        <input type="hidden" name="id" value={topping.id} />

        <span>{topping.name}</span>
      </div>

      <label className="flex items-center gap-1 text-sm">
        Price ₹
        <input
          name="price"
          type="number"
          step="1"
          min="0"
          defaultValue={topping.price}
          className="w-20 rounded border p-1"
        />
      </label>

      <label className="flex items-center gap-1 text-sm">
        <input
          name="is_available"
          type="checkbox"
          defaultChecked={topping.is_available}
        />
        In stock
      </label>

      <button
        disabled={isPending}
        className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:cursor-pointer disabled:opacity-50"
      >
        {isPending ? "Saving..." : "Update"}
      </button>

      {state && (
        <p
          className={`w-auto px-2 py-1 rounded-xl text-sm ${state.ok ? "text-green-700 bg-green-100" : "text-red-600 bg-red-100"}`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
