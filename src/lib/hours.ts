export type DayHours = {
  weekday: number; // 0 = Sunday
  is_closed: boolean;
  open_time: string; // "HH:MM"
  close_time: string; // "HH:MM"
};

const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

// What weekday and minute-of-day is it in a given time zone?
export function nowInZone(
  now: Date,
  timeZone: string,
): { weekday: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return {
    weekday: names.indexOf(get("weekday")),
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export function isOpenAt(
  hours: DayHours[],
  weekday: number,
  minutes: number,
): boolean {
  const today = hours.find((h) => h.weekday === weekday);
  const yesterday = hours.find((h) => h.weekday === (weekday + 6) % 7);

  // Today's own interval
  if (today && !today.is_closed) {
    const open = toMinutes(today.open_time);
    const close = toMinutes(today.close_time);
    if (open < close && minutes >= open && minutes < close) return true;
    if (open > close && minutes >= open) return true; // runs past midnight
    // open === close is treated as closed
  }

  // Yesterday's late-night interval still running this morning
  if (yesterday && !yesterday.is_closed) {
    const open = toMinutes(yesterday.open_time);
    const close = toMinutes(yesterday.close_time);
    if (open > close && minutes < close) return true;
  }

  return false;
}

export function isOpenNow(
  hours: DayHours[],
  timeZone: string,
  now: Date = new Date(),
): boolean {
  const { weekday, minutes } = nowInZone(now, timeZone);
  return isOpenAt(hours, weekday, minutes);
}

export const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// "18:00" -> "6:00 PM"
export function formatTime(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

// When does the restaurant next open? dayOffset 0 = later today.
export function nextOpening(
  hours: DayHours[],
  weekday: number,
  minutes: number,
): { dayOffset: number; time: string } | null {
  for (let offset = 0; offset <= 7; offset++) {
    const day = hours.find((h) => h.weekday === (weekday + offset) % 7);
    if (!day || day.is_closed || day.open_time === day.close_time) continue;
    if (offset === 0 && toMinutes(day.open_time) <= minutes) continue;
    return { dayOffset: offset, time: day.open_time };
  }
  return null;
}

export function describeOpening(
  next: { dayOffset: number; time: string },
  todayWeekday: number,
): string {
  const day =
    next.dayOffset === 0
      ? "today"
      : next.dayOffset === 1
        ? "tomorrow"
        : next.dayOffset === 7
          ? `next ${WEEKDAY_NAMES[todayWeekday]}`
          : WEEKDAY_NAMES[(todayWeekday + next.dayOffset) % 7];
  return `${day} at ${formatTime(next.time)}`;
}
// Today's date and minute-of-day in a time zone, e.g. { date: "2026-12-26", minutes: 600 }
export function zonedToday(
  now: Date,
  timeZone: string,
): { date: string; minutes: number } {
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now); // en-CA writes YYYY-MM-DD
  return { date, minutes: nowInZone(now, timeZone).minutes };
}

// Working with plain "YYYY-MM-DD" strings (always in UTC, so no zone surprises)
export function weekdayOfDate(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function daysBetween(from: string, to: string): number {
  return Math.round(
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
      86_400_000,
  );
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

// "2026-12-26" -> "Sat, 26 Dec"
export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}
