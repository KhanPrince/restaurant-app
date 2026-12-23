"use client";

import { useActionState } from "react";
import { saveContact } from "@/src/app/admin/hours/actions";
import type { UpdateState } from "@/src/app/admin/menu/actions";

export type ContactSettings = {
  name: string;
  phone: string | null;
  address: string | null;
  orders_paused: boolean;
};

export default function ContactForm({
  settings,
}: {
  settings: ContactSettings;
}) {
  const [state, formAction, isPending] = useActionState<UpdateState, FormData>(
    saveContact,
    null,
  );

  return (
    <form
      action={formAction}
      className="mb-8 max-w-2xl space-y-3 rounded-xl border text-slate-600 bg-white p-4"
    >
      <h2 className="font-medium">Contact details</h2>

      <input
        name="name"
        defaultValue={settings.name}
        placeholder="Restaurant name"
        required
        maxLength={60}
        className="w-full rounded border p-2 text-sm"
      />
      <input
        name="phone"
        defaultValue={settings.phone ?? ""}
        placeholder="Phone number"
        className="w-full rounded border p-2 text-sm"
      />
      <textarea
        name="address"
        defaultValue={settings.address ?? ""}
        placeholder="Address"
        rows={2}
        maxLength={200}
        className="w-full rounded border p-2 text-sm"
      />

      <label className="flex items-start gap-2 rounded-md border border-yellow-300 bg-yellow-50 p-3 text-sm">
        <input
          name="orders_paused"
          type="checkbox"
          defaultChecked={settings.orders_paused}
          className="mt-1"
        />
        <span>
          <span className="font-medium">Pause all new orders</span>
          <br />
          Use this when the kitchen is overwhelmed. Customers will see that
          ordering is paused, whatever the opening hours say.
        </span>
      </label>

      <button
        disabled={isPending}
        className="rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {isPending ? "Saving..." : "Save details"}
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
