import { daysBetween, isOpenAt, weekdayOfDate, type DayHours } from "./hours";

export const MAX_PARTY = 12;
export const MIN_LEAD_MINUTES = 60;
export const MAX_DAYS_AHEAD = 30;

export type SlotCheck = { ok: true } | { ok: false; message: string };

export function checkSlot(args: {
  date: string; // "YYYY-MM-DD", restaurant's local date
  time: string; // "HH:MM"
  today: string; // restaurant's local date right now
  nowMinutes: number; // restaurant's local minute-of-day right now
  hours: DayHours[];
}): SlotCheck {
  const { date, time, today, nowMinutes, hours } = args;

  const validDate =
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
    new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date; // rejects 31 Feb
  if (!validDate) return { ok: false, message: "Please choose a valid date." };

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return { ok: false, message: "Please choose a valid time." };
  }

  const [h, m] = time.split(":").map(Number);
  const minutes = h * 60 + m;
  const ahead = daysBetween(today, date);

  if (ahead < 0) return { ok: false, message: "That date is in the past." };
  if (ahead > MAX_DAYS_AHEAD) {
    return {
      ok: false,
      message: `We take bookings up to ${MAX_DAYS_AHEAD} days ahead.`,
    };
  }
  if (ahead === 0 && minutes < nowMinutes + MIN_LEAD_MINUTES) {
    return {
      ok: false,
      message: "Please book at least an hour ahead, or call us.",
    };
  }
  if (!isOpenAt(hours, weekdayOfDate(date), minutes)) {
    return {
      ok: false,
      message: "We're closed at that time. Please check our opening hours.",
    };
  }

  return { ok: true };
}
