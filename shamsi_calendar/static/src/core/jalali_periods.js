/** @odoo-module **/

import { fromGregorian, monthLength, toPersianDigits } from "./jalali.js";

export const JALALI_MONTH_NAMES = [
    "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];

const JALALI_QUARTERS = [
    { id: "first_quarter", description: "بهار", quarter: 1, firstMonth: 1, lastMonth: 3 },
    { id: "second_quarter", description: "تابستان", quarter: 2, firstMonth: 4, lastMonth: 6 },
    { id: "third_quarter", description: "پاییز", quarter: 3, firstMonth: 7, lastMonth: 9 },
    { id: "fourth_quarter", description: "زمستان", quarter: 4, firstMonth: 10, lastMonth: 12 },
];

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function generatorId(unit, offset) {
    if (!offset) {
        return unit;
    }
    return `${unit}${offset > 0 ? "+" : "-"}${Math.abs(offset)}`;
}

function shiftMonth(year, month, offset) {
    const absoluteMonth = year * 12 + month - 1 + offset;
    return {
        year: Math.floor(absoluteMonth / 12),
        month: ((absoluteMonth % 12) + 12) % 12 + 1,
    };
}

function getReferenceJalali(referenceDate) {
    return fromGregorian(referenceDate.year, referenceDate.month, referenceDate.day);
}

/**
 * Builds Odoo-compatible period option IDs, but with Jalali month/year semantics.
 * referenceDate only needs Gregorian year, month and day properties.
 */
export function getJalaliPeriodOptions(referenceDate, optionsParams) {
    const reference = getReferenceJalali(referenceDate);
    const {
        startYear = -2,
        endYear = 0,
        startMonth = -2,
        endMonth = 0,
        customOptions = [],
    } = optionsParams;

    const months = [];
    for (let offset = startMonth; offset <= endMonth; offset++) {
        const target = shiftMonth(reference.year, reference.month, offset);
        const yearOffset = clamp(target.year - reference.year, startYear, endYear);
        months.push({
            id: generatorId("month", offset),
            defaultYearId: generatorId("year", yearOffset),
            description: JALALI_MONTH_NAMES[target.month - 1],
            granularity: "month",
            groupNumber: 1,
            plusParam: { months: offset },
            jalaliMonth: target.month,
            jalaliYearOffset: target.year - reference.year,
        });
    }

    const defaultYearId = generatorId("year", clamp(0, startYear, endYear));
    const quarters = [...JALALI_QUARTERS].reverse().map((quarter) => ({
        id: quarter.id,
        defaultYearId,
        description: quarter.description,
        granularity: "quarter",
        groupNumber: 1,
        setParam: { quarter: quarter.quarter },
        jalaliFirstMonth: quarter.firstMonth,
        jalaliLastMonth: quarter.lastMonth,
    }));

    const years = [];
    for (let offset = endYear; offset >= startYear; offset--) {
        years.push({
            id: generatorId("year", offset),
            description: toPersianDigits(reference.year + offset),
            granularity: "year",
            groupNumber: 2,
            plusParam: { years: offset },
            yearOffset: offset,
        });
    }

    const custom = customOptions.map((option) => ({
        id: `custom_${option.id.replace(/^custom_/, "")}`,
        description: option.description,
        granularity: "withDomain",
        groupNumber: 3,
        domain: option.domain,
    }));

    return [...months.reverse(), ...quarters, ...years, ...custom];
}

/**
 * Returns Jalali boundaries for selected options. The caller serializes them
 * into Odoo Date/Datetime domain values, preserving the user's timezone.
 */
export function getJalaliPeriodRanges(referenceDate, optionsParams, selectedOptionIds) {
    const reference = getReferenceJalali(referenceDate);
    const options = getJalaliPeriodOptions(referenceDate, optionsParams);
    const selected = selectedOptionIds
        .map((id) => options.find((option) => option.id === id))
        .filter(Boolean);

    const custom = selected.find((option) => option.granularity === "withDomain");
    if (custom) {
        return { customDomain: custom.domain, description: custom.description, ranges: [] };
    }

    const years = selected.filter((option) => option.granularity === "year");
    const periods = selected.filter((option) =>
        option.granularity === "month" || option.granularity === "quarter"
    );
    const ranges = [];

    for (const yearOption of years) {
        const year = reference.year + yearOption.yearOffset;
        const selectedPeriods = periods.length ? periods : [null];
        for (const period of selectedPeriods) {
            const firstMonth = period
                ? period.granularity === "month" ? period.jalaliMonth : period.jalaliFirstMonth
                : 1;
            const lastMonth = period
                ? period.granularity === "month" ? period.jalaliMonth : period.jalaliLastMonth
                : 12;
            const start = { year, month: firstMonth, day: 1 };
            const end = {
                year,
                month: lastMonth,
                day: monthLength(year, lastMonth),
            };
            const periodName = period
                ? period.granularity === "month"
                    ? JALALI_MONTH_NAMES[period.jalaliMonth - 1]
                    : period.description
                : "";
            const description = [periodName, toPersianDigits(year)].filter(Boolean).join(" ");
            ranges.push({ start, end, description });
        }
    }

    return {
        customDomain: null,
        description: ranges.map((range) => range.description).join("/"),
        ranges,
    };
}

export function isJalaliYearSelected(generatorIds) {
    return generatorIds.some((id) => id.startsWith("year"));
}
