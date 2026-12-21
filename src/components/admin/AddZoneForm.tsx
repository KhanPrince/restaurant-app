"use client";

import { addZone } from "@/src/app/admin/delivery/actions";
import { UpdateState } from "@/src/app/admin/menu/actions";
import { useActionState } from "react";

export default function AddZoneForm() {
  const [state, formAction, isPending] = useActionState<UpdateState, FormData>(
    addZone,
    null,
  );

  return (
    <form
      id="add-zone-form"
      action={formAction}
      className="grid flex-1  items-center gap-2 lg:gap-x-10 lg:grid-cols-2 mb-4     text-slate-600  p-4 rounded-xl border-2 overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md"
    >
      <label className="flex items-center justify-between  text-sm">
        name
        <input
          name="name"
          type="text"
          required
          maxLength={40}
          className="w-48 rounded border p-2 text-sm"
        />
      </label>

      <label className="flex items-center justify-between  text-sm">
        delivery charges
        <input
          name="fee"
          type="number"
          min={0}
          required
          className="w-32 rounded border p-2 text-sm"
        />
      </label>
      <label className="flex items-center justify-between  text-sm">
        max delivery distance
        <input
          name="max_km"
          type="number"
          step={0.1}
          required
          max={100}
          className="w-32 rounded border p-2 text-sm"
        />
      </label>
      <label className="flex items-center justify-between  text-sm">
        minimum orders for this zone
        <input
          name="min_order"
          type="number"
          min={0}
          required
          className="w-32 rounded border p-2 text-sm"
        />
      </label>

      <button
        disabled={isPending}
        className="rounded-md bg-blue-600 px-auto w-full py-2 text-white hover:cursor-pointer disabled:opacity-50"
      >
        {isPending ? "Adding Zone..." : "Add Zone"}
      </button>

      {state && (
        <p
          className={` px-2 w-auto rounded-xl text-sm ${state.ok ? " text-green-700" : "  text-red-600"}`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
