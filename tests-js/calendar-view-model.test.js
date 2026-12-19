import test from "node:test";
import assert from "node:assert/strict";
import { fromGregorian, parseJalali, toGregorian, weekday } from "../persian_calendar/static/src/core/jalali.js";

test("calendar weekday convention starts on Saturday", () => {
    assert.equal(weekday(1403, 1, 1), 4);
    assert.equal(weekday(1404, 1, 1), 6);
});

test("calendar selection round-trips through canonical Gregorian date", () => {
    const gregorian = toGregorian(1403, 1, 1);
    assert.deepEqual(gregorian, { year: 2024, month: 3, day: 20 });
    assert.deepEqual(fromGregorian(gregorian.year, gregorian.month, gregorian.day), {
        year: 1403, month: 1, day: 1,
    });
    assert.equal(parseJalali("۱۴۰۳/۰۱/۰۱"), "2024-03-20");
});
