# Copyright (C) Persian Calendar contributors
# License LGPL-3.0-or-later
"""Explicit Jalali CSV date parsing helpers.

These helpers are used only when the Odoo import wizard's date system is set to
Persian (Jalali). The normal Gregorian import path remains unchanged.
"""
from __future__ import annotations

import re

from .jalali import parse_jalali, to_latin_digits


_VALUE_PATTERN = re.compile(
    r"^(?P<date>\d{4}[/-]\d{1,2}[/-]\d{1,2})"
    r"(?:[ T](?P<time>\d{1,2}:\d{2}(?::\d{2})?))?$"
)
_TIME_PATTERN = re.compile(r"^(\d{1,2}):(\d{2})(?::(\d{2}))?$")


def _match_jalali_value(value: str):
    if not isinstance(value, str):
        raise TypeError("Jalali import values must be strings")
    normalized = to_latin_digits(value).strip()
    match = _VALUE_PATTERN.fullmatch(normalized)
    if not match:
        raise ValueError("Use YYYY/MM/DD or YYYY/MM/DD HH:MM[:SS] for Jalali dates")
    return match


def is_jalali_import_value(value: str) -> bool:
    """Return whether a value has a valid Jalali date shape and date."""
    try:
        match = _match_jalali_value(value)
        parse_jalali(match.group("date"))
        if match.group("time"):
            _parse_time(match.group("time"))
        return True
    except (TypeError, ValueError):
        return False


def has_jalali_time(value: str) -> bool:
    """Return whether a valid Jalali import value includes a time component."""
    match = _match_jalali_value(value)
    parse_jalali(match.group("date"))
    if match.group("time"):
        _parse_time(match.group("time"))
    return bool(match.group("time"))


def _parse_time(value: str) -> tuple[int, int, int]:
    match = _TIME_PATTERN.fullmatch(value)
    if not match:
        raise ValueError("Time must use HH:MM or HH:MM:SS")
    hour, minute, second = (int(part or 0) for part in match.groups())
    if hour > 23 or minute > 59 or second > 59:
        raise ValueError("Time is outside the valid 24-hour range")
    return hour, minute, second


def parse_jalali_import_value(value: str, field_type: str) -> str:
    """Convert a Jalali CSV value to Odoo's canonical Gregorian server string.

    Date values become YYYY-MM-DD. Datetime values become
    YYYY-MM-DD HH:MM:SS and follow Odoo's import convention: the supplied
    wall-clock time is interpreted as a server/UTC datetime, just like Odoo's
    native CSV datetime parser.
    """
    if field_type not in {"date", "datetime"}:
        raise ValueError("Only date and datetime fields support Jalali import")
    match = _match_jalali_value(value)
    gregorian = parse_jalali(match.group("date"))
    date_value = f"{gregorian.year:04d}-{gregorian.month:02d}-{gregorian.day:02d}"
    if field_type == "date":
        return date_value
    hour, minute, second = _parse_time(match.group("time")) if match.group("time") else (0, 0, 0)
    return f"{date_value} {hour:02d}:{minute:02d}:{second:02d}"
