"use client";

import { deleteZone, updateZone } from "@/src/app/admin/delivery/actions";
import { UpdateState } from "@/src/app/admin/menu/actions";
import { DeliveryZone } from "@/src/types";
import { useActionState } from "react";

export default function ZoneRow({ zone }: { zone: DeliveryZone }) {
  const [updateState, updateAction, isUpdating] = useActionState<
    UpdateState,
    FormData
  >(updateZone, null);
  const [deleteState, deleteAction, isDeleting] = useActionState<
    UpdateState,
    FormData
  >(deleteZone, null);

  const isPending = isUpdating || isDeleting;
  const activeState = updateState ?? deleteState;

  function handleUpdateSubmit(e: React.FormEvent<HTMLFormElement>) {
    const data = new FormData(e.currentTarget);
    const ok = window.confirm(
      `Update "${zone.name}"?\n\nFee: ₹${data.get("fee")}\nMin Orders: ${data.get("min_order")}\nMax distance: ${data.get("max_km")} `,
    );
    if (!ok) e.preventDefault();
  }
  function handleDeleteSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (!window.confirm(`Delete "${zone.name}"? This cannot be undone.`)) {
      e.preventDefault();
    }
  }
  return (
    <div className="w-full flex flex-1 flex-col flex-wrap items-center gap-2 text-slate-600 bg-white  rounded-xl">
      <form
        id={`update-form-${zone.id}`}
        action={updateAction}
        onSubmit={handleUpdateSubmit}
        className="w-full grid flex-1 lg:grid-cols-2 items-center gap-2   lg:gap-x-10   bg-white p-4"
      >
        <input type="hidden" name="id" value={zone.id ?? ""} />
        <label className="flex items-center justify-between  text-sm">
          name
          <input
            name="name"
            defaultValue={zone.name ?? ""}
            type="text"
            className="w-48 rounded border p-2 text-sm"
          />
        </label>

        <label className="flex items-center gap-1 text-sm">
          <input
            name="is_active"
            type="checkbox"
            defaultChecked={zone.is_active}
          />
          Active
        </label>

        <label className="flex items-center justify-between  text-sm">
          delivery charges
          <input
            name="fee"
            defaultValue={zone.fee ?? ""}
            type="number"
            min={0}
            className="w-32 rounded border p-2 text-sm"
          />
        </label>
        <label className="flex items-center justify-between  text-sm">
          max delivery distance
          <input
            name="max_km"
            defaultValue={zone.max_km ?? ""}
            type="number"
            step={0.1}
            max={100}
            className="w-32 rounded border p-2 text-sm"
          />
        </label>
        <label className="flex items-center justify-between  text-sm">
          minimum orders for this zone
          <input
            name="min_order"
            defaultValue={zone.min_order ?? ""}
            type="number"
            min={0}
            className="w-32 rounded border p-2 text-sm"
          />
        </label>

        <button
          disabled={isPending}
          className="w-full rounded-md bg-blue-600  py-2 text-white hover:cursor-pointer disabled:opacity-50"
        >
          {isPending ? "Updating..." : "Update"}
        </button>
      </form>
      <form
        id={`delete-form-${zone.id}`}
        action={deleteAction}
        onSubmit={handleDeleteSubmit}
        className="w-full grid grid-cols-1 lg:grid-cols-2 items-center gap-2   lg:gap-x-10    bg-white p-4 pt-0"
      >
        <input type="hidden" name="id" value={zone.id} />
        <div className="bg-transparent"></div>
        <button
          type="submit"
          disabled={isPending}
          className=" order-1 md:order-2 w-full rounded-md bg-red-600  py-2  text-white hover:cursor-pointer disabled:opacity-50"
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </form>

      {activeState && (
        <p
          className={`text-sm ${activeState.ok ? "text-green-700" : "text-red-600"}`}
        >
          {activeState.message}
        </p>
      )}
    </div>
  );
}
