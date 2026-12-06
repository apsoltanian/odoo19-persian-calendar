import assert from "node:assert/strict";
import test from "node:test";

import { fromGregorian, toGregorian, monthLength, weekday } from "../shamsi_calendar/static/src/core/jalali.js";
import {
    getJalaliPeriodOptions,
    getJalaliPeriodRanges,
} from "../shamsi_calendar/static/src/core/jalali_periods.js";

const nowruz1403 = { year: 2024, month: 3, day: 20 };
const defaultOptions = {
    startYear: -2,
    endYear: 0,
    startMonth: -2,
    endMonth: 0,
    customOptions: [],
};

test("December 6 2026 converts to Sunday 15 Azar 1405", () => {
    assert.deepEqual(fromGregorian(2026, 12, 6), { year: 1405, month: 9, day: 15 });
    assert.equal(weekday(1405, 9, 15), 1);
    assert.equal(monthLength(1405, 9), 30);
});

test("date filter month options use Jalali month names and year offsets", () => {
    const options = getJalaliPeriodOptions(nowruz1403, defaultOptions);
    const esfand = options.find((option) => option.id === "month-1");
    const farvardin = options.find((option) => option.id === "month");
    assert.equal(esfand.description, "اسفند");
    assert.equal(esfand.defaultYearId, "year-1");
    assert.equal(farvardin.description, "فروردین");
    assert.equal(farvardin.defaultYearId, "year");
    assert.equal(options.find((option) => option.id === "year").description, "۱۴۰۳");
});

test("a previous-month filter resolves to the previous Jalali year at Nowruz", () => {
    const result = getJalaliPeriodRanges(nowruz1403, defaultOptions, ["year-1", "month-1"]);
    assert.equal(result.ranges.length, 1);
    assert.deepEqual(result.ranges[0].start, { year: 1402, month: 12, day: 1 });
    assert.deepEqual(result.ranges[0].end, { year: 1402, month: 12, day: 29 });
    assert.deepEqual(toGregorian(1402, 12, 1), { year: 2024, month: 2, day: 20 });
    assert.deepEqual(toGregorian(1402, 12, 29), { year: 2024, month: 3, day: 19 });
});

test("a Jalali year range spans Farvardin through the actual Esfand length", () => {
    const result = getJalaliPeriodRanges(nowruz1403, defaultOptions, ["year"]);
    assert.deepEqual(result.ranges[0].start, { year: 1403, month: 1, day: 1 });
    assert.deepEqual(result.ranges[0].end, { year: 1403, month: 12, day: 30 });
    assert.deepEqual(toGregorian(1403, 12, 30), { year: 2025, month: 3, day: 20 });
});

test("Jalali quarter filters cover the three corresponding Jalali months", () => {
    const result = getJalaliPeriodRanges(nowruz1403, defaultOptions, ["year", "first_quarter"]);
    assert.deepEqual(result.ranges[0].start, { year: 1403, month: 1, day: 1 });
    assert.deepEqual(result.ranges[0].end, { year: 1403, month: 3, day: 31 });
    assert.equal(result.ranges[0].description, "بهار ۱۴۰۳");
});

test("custom date filter domains are preserved unchanged", () => {
    const params = {
        ...defaultOptions,
        customOptions: [{
            id: "custom_last_30_days",
            description: "۳۰ روز اخیر",
            domain: "[('date', '>=', '2024-02-20')]",
        }],
    };
    const result = getJalaliPeriodRanges(nowruz1403, params, ["custom_last_30_days"]);
    assert.equal(result.customDomain, params.customOptions[0].domain);
    assert.equal(result.description, "۳۰ روز اخیر");
    assert.deepEqual(result.ranges, []);
});
