/** @odoo-module **/

/**
 * Odoo-facing adapter for the vendored, upstream jalaali-js 2.0.1 package.
 * The upstream implementation is kept in static/lib/jalaali.js and generated
 * from the exact npm release by CI; this file only preserves this addon's API.
 */
import {
    MIN_JALAALI_YEAR,
    MAX_JALAALI_YEAR,
    toJalaali,
    toGregorian as upstreamToGregorian,
    isValidJalaaliDate,
    isLeapJalaaliYear,
    jalaaliMonthLength,
} from "../../lib/jalaali.js";

export { MIN_JALAALI_YEAR, MAX_JALAALI_YEAR };

export function isLeapYear(year) {
    if (!Number.isInteger(year)) {
        throw new TypeError("Jalali year must be an integer");
    }
    return isLeapJalaaliYear(year);
}

export function monthLength(year, month) {
    if (!Number.isInteger(year)) {
        throw new TypeError("Jalali year must be an integer");
    }
    if (!Number.isInteger(month) || month < 1 || month > 12) {
        throw new RangeError("Jalali month must be between 1 and 12");
    }
    return jalaaliMonthLength(year, month);
}

export function isValidDate(year, month, day) {
    return Number.isInteger(year) && Number.isInteger(month) && Number.isInteger(day) &&
        isValidJalaaliDate(year, month, day);
}

export function toGregorian(year, month, day) {
    if (!isValidDate(year, month, day)) {
        throw new RangeError("Invalid Jalali date");
    }
    const { gy, gm, gd } = upstreamToGregorian(year, month, day);
    return { year: gy, month: gm, day: gd };
}

export function fromGregorian(year, month, day) {
    if (![year, month, day].every(Number.isInteger) ||
        month < 1 || month > 12 || day < 1) {
        throw new RangeError("Invalid Gregorian date");
    }
    const gregorianLeap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const monthDays = [31, gregorianLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (day > monthDays[month - 1]) {
        throw new RangeError("Invalid Gregorian date");
    }
    const { jy, jm, jd } = toJalaali(year, month, day);
    return { year: jy, month: jm, day: jd };
}

/** Saturday=0 through Friday=6, independent of host timezone and DST. */
export function weekday(year, month, day) {
    if (!isValidDate(year, month, day)) throw new RangeError("Invalid Jalali date");
    const gregorian = toGregorian(year, month, day);
    const date = new Date(0);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCFullYear(gregorian.year, gregorian.month - 1, gregorian.day);
    return (date.getUTCDay() + 1) % 7;
}

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function toPersianDigits(value) {
    return String(value).replace(/[0-9]/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

export function toLatinDigits(value) {
    return String(value)
        .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
        .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)));
}

export function formatJalali(year, month, day, { persianDigits = true, separator = "/" } = {}) {
    if (separator !== "/" && separator !== "-") {
        throw new RangeError("separator must be '/' or '-'");
    }
    if (!isValidDate(year, month, day)) throw new RangeError("Invalid Jalali date");
    const yearText = year < 0
        ? `-${String(Math.abs(year)).padStart(3, "0")}`
        : String(year).padStart(4, "0");
    const value = `${yearText}${separator}${String(month).padStart(2, "0")}${separator}${String(day).padStart(2, "0")}`;
    return persianDigits ? toPersianDigits(value) : value;
}

/** Parse YYYY/MM/DD or YYYY-MM-DD Jalali input; returns canonical Gregorian ISO date. */
export function parseJalali(value) {
    if (typeof value !== "string") {
        throw new TypeError("Jalali date input must be a string");
    }
    const normalized = toLatinDigits(value).trim();
    const match = normalized.match(/^(-?\d{1,4})[/-](\d{1,2})[/-](\d{1,2})$/);
    if (!match) throw new RangeError("Use a Jalali date such as ۱۴۰۳/۰۱/۰۱");
    const [, y, m, d] = match;
    const gregorian = toGregorian(Number(y), Number(m), Number(d));
    return `${String(gregorian.year).padStart(4, "0")}-${String(gregorian.month).padStart(2, "0")}-${String(gregorian.day).padStart(2, "0")}`;
}
