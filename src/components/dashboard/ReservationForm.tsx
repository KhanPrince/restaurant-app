"use client";

import { useActionState } from "react";
import {
  createReservation,
  type ReserveState,
} from "@/src/app/dashboard/reserve-table/actions";
import { MAX_PARTY } from "@/src/lib/reservation-rules";

export default function ReservationForm({
  minDate,
  maxDate,
}: {
  minDate: string;
  maxDate: string;
}) {
  const [state, formAction, isPending] = useActionState<ReserveState, FormData>(
    createReservation,
    null,
  );

  return (
    <form
      action={formAction}
      className="flex bg-white text-slate-600 p-3 rounded-xl max-w-md flex-col gap-3"
    >
      <input
        name="name"
        placeholder="Your name"
        required
        maxLength={60}
        autoComplete="name"
        className="rounded border p-2"
      />
      <input
        name="phone"
        type="tel"
        inputMode="tel"
        placeholder="Mobile number, e.g. 98765 43210"
        required
        autoComplete="tel"
        className="rounded border p-2"
      />

      <label className="text-sm">
        <span className="mb-1 block font-medium">Number of guests</span>
        <select
          name="party_size"
          defaultValue="2"
          className="w-full rounded border p-2"
        >
          {Array.from({ length: MAX_PARTY }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "guest" : "guests"}
            </option>
          ))}
        </select>
      </label>

      <div className="flex gap-3">
        <label className="grow text-sm">
          <span className="mb-1 block font-medium">Date</span>
          <input
            name="date"
            type="date"
            required
            min={minDate}
            max={maxDate}
            className="w-full rounded border p-2"
          />
        </label>
        <label className="grow text-sm">
          <span className="mb-1 block font-medium">Time</span>
          <input
            name="time"
            type="time"
            required
            step={900}
            className="w-full rounded border p-2"
          />
        </label>
      </div>

      <textarea
        name="notes"
        placeholder="Anything we should know? (optional)"
        rows={2}
        maxLength={200}
        className="rounded border p-2"
      />

      {state && <p className="text-sm text-red-600">{state.message}</p>}

      <button
        disabled={isPending}
        className="rounded-md bg-blue-600 py-3 font-medium text-white disabled:opacity-50"
      >
        {isPending ? "Booking..." : "Request a table"}
      </button>
    </form>
  );
}
