# Copyright (C) Persian Calendar contributors
# License LGPL-3.0-or-later
"""Regression tests for the standalone calendar engine."""
import json
import unittest
from datetime import date
from pathlib import Path

from ..lib.jalali import (
    MAX_JALALI_YEAR,
    MIN_JALALI_YEAR,
    JalaliDate,
    GregorianDate,
    add_days,
    from_gregorian,
    is_leap_year,
    is_valid_date,
    month_length,
    format_jalali,
    parse_jalali,
    to_latin_digits,
    to_persian_digits,
    to_gregorian,
    weekday,
)


class TestJalaliCalendar(unittest.TestCase):
    def test_known_conversions(self):
        self.assertEqual(to_gregorian(1395, 1, 23), GregorianDate(2016, 4, 11))
        self.assertEqual(from_gregorian(date(2024, 3, 20)), JalaliDate(1403, 1, 1))
        self.assertEqual(from_gregorian(date(2025, 3, 21)), JalaliDate(1404, 1, 1))
        self.assertEqual(from_gregorian(date(2026, 3, 21)), JalaliDate(1405, 1, 1))

    def test_leap_year_and_month_lengths(self):
        self.assertTrue(is_leap_year(1395))
        self.assertFalse(is_leap_year(1394))
        self.assertEqual(month_length(1403, 12), 30)
        self.assertEqual(month_length(1404, 12), 29)
        self.assertEqual([month_length(1404, m) for m in range(1, 13)],
                         [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29])

    def test_validation(self):
        self.assertTrue(is_valid_date(1403, 12, 30))
        self.assertFalse(is_valid_date(1404, 12, 30))
        self.assertFalse(is_valid_date(1404, 13, 1))
        self.assertFalse(is_valid_date(1404, 1, 0))
        self.assertFalse(is_valid_date(True, 1, 1))
        with self.assertRaises(ValueError):
            to_gregorian(1404, 12, 30)

    def test_weekday_is_saturday_based(self):
        self.assertEqual(weekday(1403, 1, 1), 4)  # Wednesday
        self.assertEqual(weekday(1404, 1, 1), 6)  # Friday

    def test_day_arithmetic(self):
        self.assertEqual(add_days(JalaliDate(1403, 1, 1), 30), JalaliDate(1403, 1, 31))
        self.assertEqual(add_days(JalaliDate(1403, 1, 31), 1), JalaliDate(1403, 2, 1))
        self.assertEqual(add_days(JalaliDate(1404, 12, 29), 1), JalaliDate(1405, 1, 1))
        self.assertEqual(add_days(JalaliDate(1403, 1, 1), -1), JalaliDate(1402, 12, 29))

    def test_round_trip_gregorian_range(self):
        # Exhaustive daily round-trip over a broad modern range.
        current = date(1800, 1, 1)
        end = date(2257, 1, 1)
        while current < end:
            jalali = from_gregorian(current)
            self.assertEqual(to_gregorian(jalali.year, jalali.month, jalali.day).to_date(), current)
            current = date.fromordinal(current.toordinal() + 1)

    def test_text_formatting_and_parsing(self):
        self.assertEqual(format_jalali(1403, 1, 1), "۱۴۰۳/۰۱/۰۱")
        self.assertEqual(format_jalali(1403, 1, 1, persian_digits=False), "1403/01/01")
        self.assertEqual(to_persian_digits("1403/01/01"), "۱۴۰۳/۰۱/۰۱")
        self.assertEqual(to_latin_digits("۱۴۰۳/٠١/۰۱"), "1403/01/01")
        self.assertEqual(parse_jalali("۱۴۰۳/۰۱/۰۱"), GregorianDate(2024, 3, 20))
        self.assertEqual(parse_jalali("1404-01-01"), GregorianDate(2025, 3, 21))
        with self.assertRaises(ValueError):
            parse_jalali("۱۴۰۴/۱۲/۳۰")
        with self.assertRaises(ValueError):
            parse_jalali("not a date")
        with self.assertRaises(TypeError):
            from_gregorian(True, 1, 1)

    def test_supported_year_bounds(self):
        self.assertTrue(is_valid_date(MIN_JALALI_YEAR, 1, 1))
        self.assertTrue(is_valid_date(MAX_JALALI_YEAR, 12, month_length(MAX_JALALI_YEAR, 12)))
        self.assertFalse(is_valid_date(MIN_JALALI_YEAR - 1, 1, 1))
        self.assertFalse(is_valid_date(MAX_JALALI_YEAR + 1, 1, 1))
        # Year bounds apply to every month, not only Esfand.
        self.assertFalse(is_valid_date(MIN_JALALI_YEAR - 1, 6, 15))
        self.assertFalse(is_valid_date(MAX_JALALI_YEAR + 1, 6, 15))
        with self.assertRaises(ValueError):
            month_length(MIN_JALALI_YEAR - 1, 1)
        with self.assertRaises(ValueError):
            month_length(MAX_JALALI_YEAR + 1, 1)


    def test_shared_cross_runtime_conformance_fixtures(self):
        fixture_path = Path(__file__).resolve().parents[2] / "tests" / "fixtures" / "calendar_conformance.json"
        fixtures = json.loads(fixture_path.read_text(encoding="utf-8"))

        for item in fixtures["jalali_to_gregorian"]:
            jalali = item["jalali"]
            gregorian = item["gregorian"]
            self.assertEqual(to_gregorian(*jalali), GregorianDate(*gregorian))
            self.assertEqual(from_gregorian(*gregorian), JalaliDate(*jalali))

        for year, month, day in fixtures["invalid_jalali"]:
            self.assertFalse(is_valid_date(year, month, day))

        for item in fixtures["weekdays_saturday_zero"]:
            self.assertEqual(weekday(*item["jalali"]), item["weekday"])

        for item in fixtures["month_lengths"]:
            self.assertEqual(month_length(item["year"], item["month"]), item["days"])

    def test_official_iranian_nowruz_reference_table(self):
        fixture_path = Path(__file__).resolve().parents[2] / "tests" / "fixtures" / "official_nowruz_1206_1498.json"
        fixture = json.loads(fixture_path.read_text(encoding="utf-8"))
        years = fixture["years"]
        self.assertEqual(len(years), 293)

        starts = []
        for item in years:
            jalali_year = item["jalali_year"]
            official_start = date.fromisoformat(item["gregorian_nowruz"])
            starts.append(official_start)
            self.assertEqual(
                to_gregorian(jalali_year, 1, 1).to_date(),
                official_start,
                f"Official Nowruz mismatch for Jalali year {jalali_year}",
            )
            self.assertEqual(
                from_gregorian(official_start),
                JalaliDate(jalali_year, 1, 1),
            )
            previous_day = date.fromordinal(official_start.toordinal() - 1)
            previous_year = jalali_year - 1
            self.assertEqual(
                from_gregorian(previous_day),
                JalaliDate(previous_year, 12, month_length(previous_year, 12)),
                f"Esfand boundary mismatch before Jalali year {jalali_year}",
            )

        for index, item in enumerate(years[:-1]):
            jalali_year = item["jalali_year"]
            year_length = (starts[index + 1] - starts[index]).days
            self.assertIn(year_length, (365, 366))
            self.assertEqual(
                is_leap_year(jalali_year),
                year_length == 366,
                f"Leap-year mismatch for Jalali year {jalali_year}",
            )
            self.assertEqual(
                month_length(jalali_year, 12),
                30 if year_length == 366 else 29,
                f"Esfand length mismatch for Jalali year {jalali_year}",
            )

if __name__ == "__main__":
    unittest.main()
