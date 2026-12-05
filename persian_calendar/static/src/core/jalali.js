/** @odoo-module **/

/**
 * Deterministic Jalali calendar utilities.
 *
 * Uses the Borkowski break-year algorithm; supported Jalali years: -61..3177.
 * Weekday numbering is Saturday=0 through Friday=6.
 */
export const MIN_JALALI_YEAR = -61;
export const MAX_JALALI_YEAR = 3177;

const BREAKS = [
    -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181,
    1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178,
];

function div(a, b) {
    return Math.trunc(a / b);
}

function mod(a, b) {
    return a - div(a, b) * b;
}

function jalCal(year) {
    if (!Number.isInteger(year) || year < MIN_JALALI_YEAR || year > MAX_JALALI_YEAR) {
        throw new RangeError(`Jalali year must be an integer between ${MIN_JALALI_YEAR} and ${MAX_JALALI_YEAR}`);
    }
    const gy = year + 621;
    let leapJ = -14;
    let jp = BREAKS[0];
    let jump = 0;
    for (let i = 1; i < BREAKS.length; i++) {
        const jm = BREAKS[i];
        jump = jm - jp;
        if (year < jm) break;
        leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4);
        jp = jm;
    }
    const n = year - jp;
    leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
    if (mod(jump, 33) === 4 && jump - n === 4) leapJ++;
    const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    const march = 20 + leapJ - leapG;
    let adjusted = n;
    if (jump - n < 6) adjusted = n - jump + div(jump + 4, 33) * 33;
    let leap = mod(mod(adjusted + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;
    return { leap, gy, march };
}

export function isLeapYear(year) {
    return jalCal(year).leap === 0;
}

export function monthLength(year, month) {
    // Validate the year even when the month length is not leap-year dependent.
    jalCal(year);
    if (!Number.isInteger(month) || month < 1 || month > 12) {
        throw new RangeError("Jalali month must be between 1 and 12");
    }
    if (month <= 6) return 31;
    if (month <= 11) return 30;
    return isLeapYear(year) ? 30 : 29;
}

export function isValidDate(year, month, day) {
    try {
        return Number.isInteger(year) && year >= MIN_JALALI_YEAR && year <= MAX_JALALI_YEAR &&
            Number.isInteger(day) && day >= 1 && day <= monthLength(year, month);
    } catch {
        return false;
    }
}

function gregorianToJdn(gy, gm, gd) {
    let value =
        div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
        div(153 * mod(gm + 9, 12) + 2, 5) +
        gd - 34840408;
    value = value - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
    return value;
}

function jdnToGregorian(jdn) {
    let j = 4 * jdn + 139361631;
    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    const i = div(mod(j, 1461), 4) * 5 + 308;
    const gd = div(mod(i, 153), 5) + 1;
    const gm = mod(div(i, 153), 12) + 1;
    const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
    return { year: gy, month: gm, day: gd };
}

function jalaliToJdn(year, month, day) {
    const { gy, march } = jalCal(year);
    return gregorianToJdn(gy, 3, march) +
        (month - 1) * 31 - div(month, 7) * (month - 7) + day - 1;
}

export function toGregorian(year, month, day) {
    if (!isValidDate(year, month, day)) {
        throw new RangeError("Invalid Jalali date");
    }
    return jdnToGregorian(jalaliToJdn(year, month, day));
}

export function fromGregorian(gy, gm, gd) {
    // Validate arithmetically: Date.UTC remaps years 0..99 to 1900..1999.
    if (![gy, gm, gd].every(Number.isInteger) || gm < 1 || gm > 12 || gd < 1) {
        throw new RangeError("Invalid Gregorian date");
    }
    const gregorianLeap = gy % 4 === 0 && (gy % 100 !== 0 || gy % 400 === 0);
    const monthDays = [31, gregorianLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (gd > monthDays[gm - 1]) {
        throw new RangeError("Invalid Gregorian date");
    }
    const jdn = gregorianToJdn(gy, gm, gd);
    let jy = Math.min(jdnToGregorian(jdn).year - 621, MAX_JALALI_YEAR);
    const { leap, gy: startYear, march } = jalCal(jy);
    const firstDay = gregorianToJdn(startYear, 3, march);
    let k = jdn - firstDay;
    if (k >= 0) {
        if (k <= 185) return { year: jy, month: 1 + div(k, 31), day: mod(k, 31) + 1 };
        k -= 186;
    } else {
        jy -= 1;
        k += 179;
        if (leap === 1) k += 1;
    }
    const result = { year: jy, month: 7 + div(k, 30), day: mod(k, 30) + 1 };
    if (!isValidDate(result.year, result.month, result.day)) {
        throw new RangeError("Gregorian date is outside the supported Jalali range");
    }
    return result;
}

export function weekday(year, month, day) {
    if (!isValidDate(year, month, day)) throw new RangeError("Invalid Jalali date");
    const { year: gy, month: gm, day: gd } = toGregorian(year, month, day);
    return (new Date(Date.UTC(gy, gm - 1, gd)).getUTCDay() + 1) % 7;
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
    if (!isValidDate(year, month, day)) throw new RangeError("Invalid Jalali date");
    const value = `${String(year).padStart(4, "0")}${separator}${String(month).padStart(2, "0")}${separator}${String(day).padStart(2, "0")}`;
    return persianDigits ? toPersianDigits(value) : value;
}

/** Parse YYYY/MM/DD or YYYY-MM-DD Jalali input; returns canonical YYYY-MM-DD. */
export function parseJalali(value) {
    const normalized = toLatinDigits(value).trim();
    const match = normalized.match(/^(\d{1,4})[/-](\d{1,2})[/-](\d{1,2})$/);
    if (!match) throw new RangeError("Use a Jalali date such as ۱۴۰۳/۰۱/۰۱");
    const [, y, m, d] = match;
    const year = Number(y), month = Number(m), day = Number(d);
    const gregorian = toGregorian(year, month, day);
    return `${String(gregorian.year).padStart(4, "0")}-${String(gregorian.month).padStart(2, "0")}-${String(gregorian.day).padStart(2, "0")}`;
}
