"use client";

import { useActionState, useState } from "react";
import { saveHours } from "@/src/app/admin/hours/actions";
import type { UpdateState } from "@/src/app/admin/menu/actions";
import type { DayHours } from "@/src/lib/hours";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// Show Monday first
const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export default function HoursForm({ hours }: { hours: DayHours[] }) {
  const [state, formAction, isPending] = useActionState<UpdateState, FormData>(
    saveHours,
    null,
  );

  return (
    <form
      action={formAction}
      className="max-w-2xl space-y-2 rounded-xl border text-slate-600 bg-white p-4"
    >
      <h2 className="font-medium">Opening hours</h2>
      <p className="text-xs text-slate-500">
        For late-night closing (for example 18:00 to 02:00), enter the later
        time as the closing time. It means after midnight.
      </p>
      {DISPLAY_ORDER.map((weekday) => {
        const day = hours.find((h) => h.weekday === weekday);
        return day ? (
          <DayRow key={weekday} weekday={weekday} day={day} />
        ) : null;
      })}
      <button
        disabled={isPending}
        className="mt-2  rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {isPending ? "Saving..." : "Save hours"}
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

function DayRow({ weekday, day }: { weekday: number; day: DayHours }) {
  const [open, setOpen] = useState(day.open_time);
  const [close, setClose] = useState(day.close_time);
  const [closed, setClosed] = useState(day.is_closed);

  // "HH:MM" strings compare correctly as text because they're zero-padded
  const overnight = !closed && open !== "" && close !== "" && close < open;

  return (
    <div className="flex flex-wrap md:justify-around items-center gap-3 text-sm">
      <span className="w-8 md:h-2/4 font-medium">{DAY_NAMES[weekday]}</span>
      <input
        name={`open_${weekday}`}
        type="time"
        value={open}
        onChange={(e) => setOpen(e.target.value)}
        disabled={closed}
        className="rounded border p-1 disabled:opacity-40"
      />
      <span>to</span>
      <div className="flex flex-col">
        {overnight && <div className="h-4 bg-transparent border-0"></div>}
        <input
          name={`close_${weekday}`}
          type="time"
          value={close}
          onChange={(e) => setClose(e.target.value)}
          disabled={closed}
          className="rounded border p-1 disabled:opacity-40"
        />
        {overnight && <span className=" text-xs text-amber-700">Next day</span>}
      </div>
      <label className="flex items-center gap-1">
        <input
          name={`closed_${weekday}`}
          type="checkbox"
          checked={closed}
          onChange={(e) => setClosed(e.target.checked)}
        />
        Closed
      </label>
    </div>
  );
}
