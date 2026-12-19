# Calendar Engine

## Algorithm and supported range

The initial engine implements the Borkowski break-year algorithm described in
Kazimierz M. Borkowski, *The Persian calendar for 3000 years* (1996). Its
documented supported Jalali year range is **-61 through 3177**, inclusive.
Inputs outside this range are rejected rather than silently extrapolated.

The algorithm is arithmetic and deterministic. It does not depend on the host
locale, browser calendar, system timezone, or current date.

## Public API

The public API is exported from `persian_calendar.lib`:

- `JalaliDate(year, month, day)`
- `GregorianDate(year, month, day)`
- `from_gregorian(date_or_year, month=None, day=None)`
- `to_gregorian(year, month, day)`
- `is_valid_date(year, month, day)`
- `is_leap_year(year)`
- `month_length(year, month)`
- `weekday(year, month, day)`
- `add_days(jalali_date, days)`

Weekday numbering is Saturday=0, Sunday=1, ..., Friday=6.

## Important distinction

The Borkowski algorithm is not identical to every possible astronomical
definition of the Solar Hijri calendar for all historical and future years.
The implementation therefore documents a bounded range and must be checked
against independent authoritative fixtures before the 1.0.0 release. A
successful round-trip test alone is not proof of calendar correctness.

## Validation strategy

- Known conversion fixtures around Nowruz and leap-year boundaries.
- Month-length and invalid-date tests.
- Saturday-based weekday checks.
- Daily Gregorian-to-Jalali-to-Gregorian round trips over the modern range.
- Independent reference data comparison before demo release.


## Shared runtime conformance

The repository now keeps a shared JSON fixture at `tests/fixtures/calendar_conformance.json`. Both the Python and JavaScript test suites consume the same conversion, invalid-date, weekday, and month-length cases. This detects drift between the two runtime implementations.

These fixtures are conformance cases, not yet a comprehensive independent authoritative reference dataset. The 1.0.0 acceptance gate still requires separately sourced reference fixtures, historical/boundary coverage, and expanded supported-range verification.
