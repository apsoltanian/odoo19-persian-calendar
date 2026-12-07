# Copyright (C) Persian Calendar contributors
# License LGPL-3.0-or-later
"""Pure-Python Jalali/Gregorian calendar calculations.

The conversion follows the Borkowski break-year algorithm. Supported Jalali
years are -61 through 3177 inclusive. Weekday numbering is Saturday=0 ... Friday=6.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date
import re
from typing import Final

MIN_JALALI_YEAR: Final = -61
MAX_JALALI_YEAR: Final = 3177
_BREAKS: Final = (
    -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181,
    1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178,
)


@dataclass(frozen=True, slots=True)
class JalaliDate:
    """Immutable Jalali date; month 1 is Farvardin."""

    year: int
    month: int
    day: int

    def isoformat(self) -> str:
        return f"{self.year:04d}-{self.month:02d}-{self.day:02d}"


@dataclass(frozen=True, slots=True)
class GregorianDate:
    """Immutable Gregorian date."""

    year: int
    month: int
    day: int

    def to_date(self) -> date:
        return date(self.year, self.month, self.day)


def _div(a: int, b: int) -> int:
    """Integer division truncated toward zero (as in the source algorithm)."""
    return abs(a) // abs(b) * (-1 if (a < 0) != (b < 0) else 1)


def _mod(a: int, b: int) -> int:
    return a - _div(a, b) * b


def _jal_cal(year: int) -> tuple[int, int, int]:
    if isinstance(year, bool) or not isinstance(year, int):
        raise TypeError("Jalali year must be an integer")
    if not MIN_JALALI_YEAR <= year <= MAX_JALALI_YEAR:
        raise ValueError(
            f"Jalali year must be between {MIN_JALALI_YEAR} and {MAX_JALALI_YEAR}"
        )

    gregorian_year = year + 621
    leap_j = -14
    previous_break = _BREAKS[0]
    jump = 0
    for current_break in _BREAKS[1:]:
        jump = current_break - previous_break
        if year < current_break:
            break
        leap_j += _div(jump, 33) * 8 + _div(_mod(jump, 33), 4)
        previous_break = current_break

    offset = year - previous_break
    leap_j += _div(offset, 33) * 8 + _div(_mod(offset, 33) + 3, 4)
    if _mod(jump, 33) == 4 and jump - offset == 4:
        leap_j += 1

    leap_g = (
        _div(gregorian_year, 4)
        - _div((_div(gregorian_year, 100) + 1) * 3, 4)
        - 150
    )
    march = 20 + leap_j - leap_g

    adjusted = offset
    if jump - offset < 6:
        adjusted = offset - jump + _div(jump + 4, 33) * 33
    leap = _mod(_mod(adjusted + 1, 33) - 1, 4)
    if leap == -1:
        leap = 4
    return leap, gregorian_year, march


def is_leap_year(year: int) -> bool:
    """Return whether *year* has 366 days."""
    return _jal_cal(year)[0] == 0


def month_length(year: int, month: int) -> int:
    """Return the number of days in a Jalali month."""
    # Validate the year even for months whose length does not depend on leap status.
    _jal_cal(year)
    if isinstance(month, bool) or not isinstance(month, int):
        raise TypeError("Jalali month must be an integer")
    if not 1 <= month <= 12:
        raise ValueError("Jalali month must be between 1 and 12")
    if month <= 6:
        return 31
    if month <= 11:
        return 30
    return 30 if is_leap_year(year) else 29


def is_valid_date(year: int, month: int, day: int) -> bool:
    """Return False for invalid components or years outside the supported range."""
    try:
        if any(isinstance(v, bool) or not isinstance(v, int) for v in (year, month, day)):
            return False
        if not MIN_JALALI_YEAR <= year <= MAX_JALALI_YEAR:
            return False
        return 1 <= day <= month_length(year, month)
    except (TypeError, ValueError):
        return False


def _gregorian_to_jdn(year: int, month: int, day: int) -> int:
    value = (
        _div((year + _div(month - 8, 6) + 100100) * 1461, 4)
        + _div(153 * _mod(month + 9, 12) + 2, 5)
        + day - 34840408
    )
    return value - _div(_div(year + 100100 + _div(month - 8, 6), 100) * 3, 4) + 752


def _jdn_to_gregorian(jdn: int) -> GregorianDate:
    j = 4 * jdn + 139361631
    j += _div(_div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908
    i = _div(_mod(j, 1461), 4) * 5 + 308
    day = _div(_mod(i, 153), 5) + 1
    month = _mod(_div(i, 153), 12) + 1
    year = _div(j, 1461) - 100100 + _div(8 - month, 6)
    return GregorianDate(year, month, day)


def _jalali_to_jdn(year: int, month: int, day: int) -> int:
    _, gregorian_year, march_day = _jal_cal(year)
    return (
        _gregorian_to_jdn(gregorian_year, 3, march_day)
        + (month - 1) * 31
        - _div(month, 7) * (month - 7)
        + day - 1
    )


def to_gregorian(year: int, month: int, day: int) -> GregorianDate:
    """Convert a valid Jalali date to its proleptic Gregorian equivalent."""
    if not is_valid_date(year, month, day):
        raise ValueError(f"Invalid Jalali date: {year:04d}-{month:02d}-{day:02d}")
    return _jdn_to_gregorian(_jalali_to_jdn(year, month, day))


def from_gregorian(year: int | date, month: int | None = None, day: int | None = None) -> JalaliDate:
    """Convert a Gregorian date or (year, month, day) components to Jalali."""
    if isinstance(year, date):
        if month is not None or day is not None:
            raise TypeError("Do not pass month/day when using a date object")
        gy, gm, gd = year.year, year.month, year.day
    else:
        if month is None or day is None:
            raise TypeError("month and day are required")
        if any(isinstance(value, bool) or not isinstance(value, int) for value in (year, month, day)):
            raise TypeError("Gregorian year, month, and day must be integers")
        try:
            date(year, month, day)
        except (TypeError, ValueError) as error:
            raise ValueError("Invalid Gregorian date") from error
        gy, gm, gd = year, month, day

    jdn = _gregorian_to_jdn(gy, gm, gd)
    jy = min(_jdn_to_gregorian(jdn).year - 621, MAX_JALALI_YEAR)
    leap, start_year, march_day = _jal_cal(jy)
    first_day = _gregorian_to_jdn(start_year, 3, march_day)
    offset = jdn - first_day
    if offset >= 0:
        if offset <= 185:
            return JalaliDate(jy, 1 + _div(offset, 31), _mod(offset, 31) + 1)
        offset -= 186
    else:
        jy -= 1
        offset += 179
        if leap == 1:
            offset += 1
    result = JalaliDate(jy, 7 + _div(offset, 30), _mod(offset, 30) + 1)
    if not is_valid_date(result.year, result.month, result.day):
        raise ValueError("Gregorian date is outside the supported Jalali range")
    return result


def weekday(year: int, month: int, day: int) -> int:
    """Return weekday with Saturday=0, Sunday=1, ..., Friday=6."""
    if not is_valid_date(year, month, day):
        raise ValueError("Invalid Jalali date")
    # Python: Monday=0; Saturday therefore maps to 5.
    return (_jdn_to_gregorian(_jalali_to_jdn(year, month, day)).to_date().weekday() + 2) % 7


def add_days(value: JalaliDate, days: int) -> JalaliDate:
    """Add an integer number of days, including across month/year boundaries."""
    if isinstance(days, bool) or not isinstance(days, int):
        raise TypeError("days must be an integer")
    if not is_valid_date(value.year, value.month, value.day):
        raise ValueError("Invalid Jalali date")
    return _jdn_to_jalali(_jalali_to_jdn(value.year, value.month, value.day) + days)


def _jdn_to_jalali(jdn: int) -> JalaliDate:
    gregorian_year = _jdn_to_gregorian(jdn).year
    year = min(gregorian_year - 621, MAX_JALALI_YEAR)
    leap, start_year, march_day = _jal_cal(year)
    first_day = _gregorian_to_jdn(start_year, 3, march_day)
    offset = jdn - first_day
    if offset >= 0:
        if offset <= 185:
            return JalaliDate(year, 1 + _div(offset, 31), _mod(offset, 31) + 1)
        offset -= 186
    else:
        year -= 1
        offset += 179
        if leap == 1:
            offset += 1
    result = JalaliDate(year, 7 + _div(offset, 30), _mod(offset, 30) + 1)
    if not is_valid_date(result.year, result.month, result.day):
        raise ValueError("Date is outside the supported Jalali range")
    return result


_PERSIAN_DIGITS: Final = "۰۱۲۳۴۵۶۷۸۹"
_ARABIC_DIGITS: Final = "٠١٢٣٤٥٦٧٨٩"


def to_persian_digits(value: object) -> str:
    """Replace ASCII digits with Persian digits in any display value."""
    return str(value).translate(str.maketrans("0123456789", _PERSIAN_DIGITS))


def to_latin_digits(value: object) -> str:
    """Normalize Persian and Arabic-Indic digits to ASCII digits."""
    translation = str.maketrans(
        _PERSIAN_DIGITS + _ARABIC_DIGITS,
        "0123456789" + "0123456789",
    )
    return str(value).translate(translation)


def format_jalali(
    year: int,
    month: int,
    day: int,
    *,
    persian_digits: bool = True,
    separator: str = "/",
) -> str:
    """Format a validated Jalali date as YYYY/MM/DD."""
    if separator not in ("/", "-"):
        raise ValueError("separator must be '/' or '-'")
    if not is_valid_date(year, month, day):
        raise ValueError("Invalid Jalali date")
    result = f"{year:04d}{separator}{month:02d}{separator}{day:02d}"
    return to_persian_digits(result) if persian_digits else result


def parse_jalali(value: str) -> GregorianDate:
    """Parse a Jalali date string and return its canonical Gregorian date.

    Accepted forms are YYYY/MM/DD and YYYY-MM-DD. Persian, Arabic-Indic,
    and ASCII digits are accepted.
    """
    if not isinstance(value, str):
        raise TypeError("Jalali date input must be a string")
    normalized = to_latin_digits(value).strip()
    match = re.fullmatch(r"(-?\d{1,4})[/-](\d{1,2})[/-](\d{1,2})", normalized)
    if not match:
        raise ValueError("Use a Jalali date such as ۱۴۰۳/۰۱/۰۱")
    year, month, day = map(int, match.groups())
    return to_gregorian(year, month, day)
