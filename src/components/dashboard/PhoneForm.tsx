"use client";

import { useActionState } from "react";
import { savePhone, type PhoneState } from "@/src/app/dashboard/phone/actions";

export default function PhoneForm() {
  const [state, formAction, isPending] = useActionState<PhoneState, FormData>(
    savePhone,
    null,
  );

  return (
    <form
      action={formAction}
      className="flex w-full mx-auto md:w-md flex-col gap-3"
    >
      <label className="text-sm font-medium" htmlFor="phone">
        Mobile number
      </label>
      <input
        id="phone"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="98765 43210"
        required
        className="rounded border p-2"
      />
      {state && (
        <p className="text-sm rounded-md p-1 bg-red-100 text-red-600">
          {state.message}
        </p>
      )}
      <button
        disabled={isPending}
        className=" hover:cursor-pointer rounded-md bg-blue-600 py-2 font-medium text-white disabled:opacity-50"
      >
        {isPending ? "Checking..." : "Continue"}
      </button>
    </form>
  );
}
