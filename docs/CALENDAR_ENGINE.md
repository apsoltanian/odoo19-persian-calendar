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

## Independent official reference data

The repository includes `tests/fixtures/official_nowruz_1206_1498.json`, a CC0 dataset containing the official Gregorian date of 1 Farvardin for every Jalali year from 1206 through 1498.

Source authority:
- Calendar Center, Institute of Geophysics, University of Tehran, *Ordinary and Leap Solar Hijri Years (1206–1498)*: https://calendar.ut.ac.ir/documents/2139738/7092644/Kabise%2BShamsi%2B1206-1498.pdf
- CC0 plain-text transcription used to prepare the fixture: https://github.com/Goudarz/PersianCalendar/blob/main/data/official/kabise-1206-1498.txt

The transcription's 1206 entry was corrected from 1827-03-22 to 1827-03-21 after checking page 1 of the official PDF. The fixture records this correction in its source metadata.

Both Python and JavaScript test suites consume the same independent dataset. For every year, they verify:
- Jalali 1 Farvardin converts to the official Gregorian Nowruz date.
- The official Gregorian date converts back to Jalali 1 Farvardin.
- The day before Nowruz maps to the final day of Esfand in the preceding Jalali year.
- For each year with a following entry, the interval between official Nowruz dates independently determines whether the year has 365 or 366 days; the engine's leap-year result and Esfand length must agree.

This is an authoritative cross-check for the stated 1206–1498 table only. It does not validate the entire algorithmic range (-61 through 3177), nor does it establish that every historical or far-future definition of the Persian calendar is identical. The computational range and independently verified official range must remain distinct in documentation and release claims.
