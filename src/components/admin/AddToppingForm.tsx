"use client";

import { useActionState } from "react";
import { addTopping } from "@/src/app/admin/toppings/actions";
import type { UpdateState } from "@/src/app/admin/menu/actions";

export default function AddToppingForm() {
  const [state, formAction, isPending] = useActionState<UpdateState, FormData>(
    addTopping,
    null,
  );

  return (
    <form
      action={formAction}
      className="mb-6 flex  flex-wrap items-center gap-3    p-3 rounded-xl border-2 overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md"
    >
      <input
        name="name"
        placeholder="New topping name"
        required
        maxLength={40}
        className="grow rounded border p-2 bg-white text-sm text-slate-600"
      />
      <label className="flex items-center gap-1 text-sm text-slate-600">
        ₹
        <input
          name="price"
          placeholder=""
          type="number"
          step="1"
          min="0"
          defaultValue={0}
          required
          className="w-20 rounded border p-2"
        />
      </label>
      <button
        disabled={isPending}
        className="rounded bg-blue-600 px-3 py-2 text-sm text-white hover:cursor-pointer disabled:opacity-50"
      >
        {isPending ? "Adding..." : "Add topping"}
      </button>

      {state && (
        <p
          className={` px-2 w-auto rounded-xl text-sm ${state.ok ? "bg-green-100 text-green-700" : " bg-red-100 text-red-600"}`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
