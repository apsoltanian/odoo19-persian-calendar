# Copyright (C) Persian Calendar contributors
# License LGPL-3.0-or-later
"""Tests for the pure Jalali import date parser."""
from __future__ import annotations

import unittest

from ..lib.import_dates import (
    has_jalali_time,
    is_jalali_import_value,
    parse_jalali_import_value,
)


class TestJalaliImportDates(unittest.TestCase):
    def test_persian_digits_convert_to_gregorian_date(self):
        self.assertEqual(
            parse_jalali_import_value("۱۴۰۳/۰۱/۰۱", "date"),
            "2024-03-20",
        )

    def test_arabic_indic_digits_and_hyphen_separator_are_supported(self):
        self.assertEqual(
            parse_jalali_import_value("١٤٠٣-٠١-٠٢", "date"),
            "2024-03-21",
        )

    def test_leap_year_esfand_30_is_accepted(self):
        self.assertEqual(
            parse_jalali_import_value("1403/12/30", "date"),
            "2025-03-20",
        )

    def test_datetime_preserves_hour_minute_and_second(self):
        value = "۱۴۰۳/۰۱/۰۱ ۰۹:۰۵:۰۷"
        self.assertTrue(is_jalali_import_value(value))
        self.assertTrue(has_jalali_time(value))
        self.assertEqual(
            parse_jalali_import_value(value, "datetime"),
            "2024-03-20 09:05:07",
        )

    def test_datetime_without_time_defaults_to_midnight(self):
        self.assertEqual(
            parse_jalali_import_value("1403/01/01", "datetime"),
            "2024-03-20 00:00:00",
        )

    def test_invalid_jalali_date_is_rejected(self):
        self.assertFalse(is_jalali_import_value("1403/13/01"))
        with self.assertRaises(ValueError):
            parse_jalali_import_value("1403/13/01", "date")

    def test_invalid_clock_is_rejected(self):
        for value in ("1403/01/01 24:00", "1403/01/01 10:60", "1403/01/01 10:20:60"):
            with self.subTest(value=value):
                self.assertFalse(is_jalali_import_value(value))
                with self.assertRaises(ValueError):
                    parse_jalali_import_value(value, "datetime")

    def test_unexpected_text_and_field_types_are_rejected(self):
        with self.assertRaises(ValueError):
            parse_jalali_import_value("۱۴۰۳/۰۱/۰۱ extra", "date")
        with self.assertRaises(ValueError):
            parse_jalali_import_value("۱۴۰۳/۰۱/۰۱", "char")


if __name__ == "__main__":
    unittest.main()
