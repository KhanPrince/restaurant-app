"use client";

import { useActionState } from "react";
import { updateReservation } from "@/src/app/admin/reservations/actions";
import type { UpdateState } from "@/src/app/admin/menu/actions";
import { formatDate, formatTime } from "@/src/lib/hours";
import {
  reservationActions,
  type ReservationStatus,
} from "@/src/lib/reservation-status";

export type AdminReservation = {
  id: string;
  customer_name: string;
  phone: string;
  party_size: number;
  reservation_date: string;
  reservation_time: string;
  notes: string | null;
  status: ReservationStatus;
};

const BADGE: Record<ReservationStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-green-100 text-green-800",
  declined: "bg-red-100 text-red-800",
  cancelled: "bg-slate-100 text-slate-700",
  completed: "bg-blue-100 text-blue-800",
  no_show: "bg-red-100 text-red-800",
};

export default function ReservationRow({ r }: { r: AdminReservation }) {
  const [state, formAction, isPending] = useActionState<UpdateState, FormData>(
    updateReservation,
    null,
  );
  const actions = reservationActions(r.status);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const submitter = (e.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null;
    const action = actions.find((a) => a.to === submitter?.value);
    if (
      action?.danger &&
      !window.confirm(`${action.label} ${r.customer_name}'s reservation?`)
    ) {
      e.preventDefault();
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 p-3 text-sm">
      <div className="w-40">
        <p className="font-semibold">{formatDate(r.reservation_date)}</p>
        <p>{formatTime(r.reservation_time.slice(0, 5))}</p>
      </div>

      <div className="min-w-48 grow">
        <p className="font-medium">
          {r.customer_name} · {r.party_size}{" "}
          {r.party_size === 1 ? "guest" : "guests"}
        </p>
        <a href={`tel:${r.phone}`} className="underline">
          {r.phone}
        </a>
        {r.notes && <p className="text-slate-600">Note: {r.notes}</p>}
      </div>

      <span className={`rounded px-2 py-0.5 text-xs ${BADGE[r.status]}`}>
        {r.status.replace("_", " ")}
      </span>

      {actions.length > 0 && (
        <form
          action={formAction}
          onSubmit={handleSubmit}
          className="flex flex-wrap gap-2"
        >
          <input type="hidden" name="id" value={r.id} />
          {actions.map((a) => (
            <button
              key={a.to}
              name="to"
              value={a.to}
              disabled={isPending}
              className={`rounded-md px-3 py-2 text-white disabled:opacity-50 ${
                a.danger ? "bg-red-600" : "bg-blue-600"
              }`}
            >
              {a.label}
            </button>
          ))}
        </form>
      )}

      {state && !state.ok && (
        <p className="w-full text-red-600">{state.message}</p>
      )}
    </div>
  );
}
