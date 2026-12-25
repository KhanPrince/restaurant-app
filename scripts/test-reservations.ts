import assert from "node:assert/strict";
import {
  zonedToday,
  formatDate,
  addDays,
  type DayHours,
} from "../src/lib/hours";
import { checkSlot } from "../src/lib/reservation-rules";

// Everyone 11:00-23:00, except Friday closed and Saturday 18:00-02:00
const hours: DayHours[] = [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
  weekday,
  is_closed: weekday === 5,
  open_time: weekday === 6 ? "18:00" : "11:00",
  close_time: weekday === 6 ? "02:00" : "23:00",
}));

// Pretend it's Wednesday 23 Dec 2026, 10:00
const now = { today: "2026-12-23", nowMinutes: 600, hours };
const ok = (date: string, time: string) => checkSlot({ ...now, date, time }).ok;

assert.equal(ok("2026-12-23", "12:00"), true); // later today
assert.equal(ok("2026-12-23", "10:30"), false); // less than an hour ahead
assert.equal(ok("2026-12-22", "19:00"), false); // yesterday
assert.equal(ok("2027-01-30", "19:00"), false); // too far ahead
assert.equal(ok("2026-12-25", "12:00"), false); // Friday is closed
assert.equal(ok("2026-12-24", "10:00"), false); // before opening
assert.equal(ok("2026-12-24", "23:00"), false); // exactly closing time
assert.equal(ok("2026-12-26", "23:00"), true); // Saturday late session
assert.equal(ok("2026-12-27", "01:00"), true); // still Saturday's session
assert.equal(ok("2026-12-27", "02:00"), false); // session over
assert.equal(ok("2026-02-31", "19:00"), false); // impossible date
assert.equal(ok("hello", "19:00"), false);
assert.equal(ok("2026-12-24", "25:00"), false);

// Date helpers
assert.deepEqual(zonedToday(new Date("2026-01-04T18:30:00Z"), "Asia/Kolkata"), {
  date: "2026-01-05",
  minutes: 0,
});
assert.equal(addDays("2026-12-30", 3), "2027-01-02");
assert.equal(formatDate("2026-12-26").startsWith("Sat"), true);
// Boundary tests. These use a week where every day is open, so that opening
// hours can't be the reason a slot is refused.
const allOpen: DayHours[] = [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
  weekday,
  is_closed: false,
  open_time: "11:00",
  close_time: "23:00",
}));
const okOpen = (date: string, time: string) =>
  checkSlot({ ...now, hours: allOpen, date, time }).ok;

// Exactly 30 days ahead is allowed, 31 is not
assert.equal(okOpen("2027-01-22", "19:00"), true);
assert.equal(okOpen("2027-01-23", "19:00"), false);

// Exactly one hour ahead is allowed (it's 10:00 now), one minute less is not
assert.equal(okOpen("2026-12-23", "11:00"), true);
assert.equal(okOpen("2026-12-23", "10:59"), false);

// Today itself is allowed, yesterday is not
assert.equal(okOpen("2026-12-23", "19:00"), true);
assert.equal(okOpen("2026-12-22", "19:00"), false);

console.log("All reservation tests passed ✓");
