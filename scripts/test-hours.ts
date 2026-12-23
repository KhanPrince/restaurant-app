import assert from "node:assert/strict";
import {
  describeOpening,
  formatTime,
  isOpenAt,
  nextOpening,
  nowInZone,
  type DayHours,
} from "../src/lib/hours";

const MON = 1,
  FRI = 5,
  SAT = 6,
  SUN = 0;
const at = (h: number, m = 0) => h * 60 + m;

// Everyone 11:00-23:00, except Friday closed and Saturday 18:00-02:00
const hours: DayHours[] = [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
  weekday,
  is_closed: weekday === FRI,
  open_time: weekday === SAT ? "18:00" : "11:00",
  close_time: weekday === SAT ? "02:00" : "23:00",
}));

// Normal day
assert.equal(isOpenAt(hours, MON, at(12)), true);
assert.equal(isOpenAt(hours, MON, at(10, 59)), false);
assert.equal(isOpenAt(hours, MON, at(11)), true); // opens exactly now
assert.equal(isOpenAt(hours, MON, at(22, 59)), true);
assert.equal(isOpenAt(hours, MON, at(23)), false); // closes exactly now

// Closed day
assert.equal(isOpenAt(hours, FRI, at(12)), false);

// Overnight: Saturday 18:00 to Sunday 02:00
assert.equal(isOpenAt(hours, SAT, at(17, 59)), false);
assert.equal(isOpenAt(hours, SAT, at(23, 30)), true);
assert.equal(isOpenAt(hours, SUN, at(1)), true); // still Saturday's session
assert.equal(isOpenAt(hours, SUN, at(2)), false);
assert.equal(isOpenAt(hours, SUN, at(12)), true); // Sunday's own hours

// A closed day's morning isn't open because of a closed "yesterday"
assert.equal(isOpenAt(hours, SAT, at(1)), false);

// Time zones: 06:30 UTC is 12:00 on Monday 5 January 2026 in India
assert.deepEqual(nowInZone(new Date("2026-01-05T06:30:00Z"), "Asia/Kolkata"), {
  weekday: 1,
  minutes: 720,
});
// 18:30 UTC on Sunday is already midnight Monday in India
assert.deepEqual(nowInZone(new Date("2026-01-04T18:30:00Z"), "Asia/Kolkata"), {
  weekday: 1,
  minutes: 0,
});

const THU = 4;

assert.deepEqual(nextOpening(hours, MON, at(10)), {
  dayOffset: 0,
  time: "11:00",
});
assert.deepEqual(nextOpening(hours, MON, at(23, 30)), {
  dayOffset: 1,
  time: "11:00",
});
// Friday is closed, so after Thursday night the next opening is Saturday
assert.deepEqual(nextOpening(hours, THU, at(23, 30)), {
  dayOffset: 2,
  time: "18:00",
});
assert.equal(
  nextOpening(
    hours.map((h) => ({ ...h, is_closed: true })),
    MON,
    at(12),
  ),
  null,
);

assert.equal(
  describeOpening({ dayOffset: 2, time: "18:00" }, THU),
  "Saturday at 6:00 PM",
);
assert.equal(
  describeOpening({ dayOffset: 1, time: "11:00" }, MON),
  "tomorrow at 11:00 AM",
);
assert.equal(formatTime("00:05"), "12:05 AM");
assert.equal(formatTime("12:00"), "12:00 PM");
assert.equal(formatTime("23:59"), "11:59 PM");

console.log("All hours tests passed ✓");
