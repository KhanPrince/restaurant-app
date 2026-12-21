"use client";

import { useActionState } from "react";
import { saveSettings } from "@/src/app/admin/delivery/actions";
import type { UpdateState } from "@/src/app/admin/menu/actions";
import type { RestaurantSettings } from "@/src/types";

export default function DeliverySettingsForm({
  settings,
}: {
  settings: RestaurantSettings;
}) {
  const [state, formAction, isPending] = useActionState<UpdateState, FormData>(
    saveSettings,
    null,
  );

  return (
    <form
      action={formAction}
      className="grid flex-1  items-center gap-2 lg:gap-x-10 lg:grid-cols-2 mb-4    text-slate-600  p-4 rounded-xl border-2 overflow-hidden border-slate-200 bg-white  shadow-sm transition hover:shadow-md"
    >
      <div className="md:col-span-2">
        <p className="mb-1 text-md font-medium">Restaurant location</p>
        <p className="mb-2 text-xs text-slate-500">
          In Google Maps, right-click your restaurant and click the two numbers
          at the top of the menu to copy them (latitude, then longitude).
        </p>
      </div>
      <label className="flex items-center justify-between  text-sm">
        Latitude
        <input
          name="latitude"
          placeholder="Latitude, e.g. 34.0837"
          defaultValue={settings.latitude ?? ""}
          inputMode="decimal"
          className="w-48 rounded border p-2 text-sm"
        />
      </label>

      <label className="flex items-center justify-between text-sm">
        Longitude
        <input
          name="longitude"
          placeholder="Longitude, e.g. 74.7973"
          defaultValue={settings.longitude ?? ""}
          inputMode="decimal"
          className="w-48 rounded border p-2 text-sm"
        />
      </label>

      <label className="flex items-center gap-1 text-sm">
        <input
          name="delivery_enabled"
          type="checkbox"
          defaultChecked={settings.delivery_enabled}
        />
        Accept delivery orders
      </label>

      <label className="flex items-center gap-1 text-sm">
        <span className="mb-1 block font-medium">
          Free delivery above (optional)
        </span>
        <span className="flex items-center justify-between gap-1 text-sm">
          ₹
          <input
            name="free_delivery_over"
            type="number"
            min="1"
            placeholder="e.g. 1000"
            defaultValue={settings.free_delivery_over ?? ""}
            className="w-32 rounded border p-2"
          />
        </span>
      </label>

      <button
        disabled={isPending}
        className=" rounded-md w-full  bg-blue-600 px-auto py-2 text-white hover:cursor-pointer disabled:opacity-50"
      >
        {isPending ? "Saving..." : "Save settings"}
      </button>

      {state && (
        <p
          className={`text-sm ${state.ok ? "text-green-700" : "text-red-600"}`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
