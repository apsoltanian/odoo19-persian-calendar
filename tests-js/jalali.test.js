import test from "node:test";
import assert from "node:assert/strict";

import {
    formatJalali,
    fromGregorian,
    isLeapYear,
    isValidDate,
    monthLength,
    parseJalali,
    toGregorian,
    toLatinDigits,
    toPersianDigits,
    weekday,
} from "../shamsi_calendar/static/src/core/jalali.js";

test("known Nowruz conversions", () => {
    assert.deepEqual(fromGregorian(2024, 3, 20), { year: 1403, month: 1, day: 1 });
    assert.deepEqual(fromGregorian(2025, 3, 21), { year: 1404, month: 1, day: 1 });
    assert.deepEqual(fromGregorian(2026, 3, 21), { year: 1405, month: 1, day: 1 });
    assert.deepEqual(toGregorian(1395, 1, 23), { year: 2016, month: 4, day: 11 });
});

test("leap years and month lengths", () => {
    assert.equal(isLeapYear(1395), true);
    assert.equal(isLeapYear(1394), false);
    assert.equal(monthLength(1403, 12), 30);
    assert.equal(monthLength(1404, 12), 29);
    assert.equal(isValidDate(1404, 12, 30), false);
});

test("Saturday-based weekday numbering", () => {
    assert.equal(weekday(1403, 1, 1), 4);
    assert.equal(weekday(1404, 1, 1), 6);
});

test("Persian and Arabic digits normalize consistently", () => {
    assert.equal(toLatinDigits("۱۴۰۳/٠١/۰۱"), "1403/01/01");
    assert.equal(toPersianDigits("1403/01/01"), "۱۴۰۳/۰۱/۰۱");
    assert.equal(formatJalali(1403, 1, 1), "۱۴۰۳/۰۱/۰۱");
});

test("Jalali input parses to canonical Gregorian ISO date", () => {
    assert.equal(parseJalali("۱۴۰۳/۰۱/۰۱"), "2024-03-20");
    assert.equal(parseJalali("1404-01-01"), "2025-03-21");
    assert.throws(() => parseJalali("۱۴۰۴/۱۲/۳۰"), RangeError);
});

test("negative supported years format and parse without losing the sign", () => {
    const gregorian = toGregorian(-61, 1, 1);
    const expected = `${String(gregorian.year).padStart(4, "0")}-${String(gregorian.month).padStart(2, "0")}-${String(gregorian.day).padStart(2, "0")}`;
    assert.equal(parseJalali("-061/01/01"), expected);
    assert.equal(formatJalali(-61, 1, 1, { persianDigits: false }), "-061/01/01");
});

test("input validation is consistent with the Python engine", () => {
    assert.throws(() => isLeapYear(1403.5), TypeError);
    assert.throws(() => monthLength(1403.5, 12), TypeError);
    assert.throws(() => formatJalali(1403, 1, 1, { separator: "." }), RangeError);
    assert.throws(() => parseJalali(14030101), TypeError);
});

test("invalid Gregorian dates and unsupported Jalali years are rejected", () => {
    assert.throws(() => fromGregorian(2025, 2, 29), RangeError);
    assert.throws(() => toGregorian(4000, 1, 1), RangeError);
    assert.equal(isValidDate(-62, 1, 1), false);
    assert.equal(isValidDate(3178, 1, 1), false);
});
