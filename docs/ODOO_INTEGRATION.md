# Odoo 19 integration

## Current field integration

The addon registers an OWL field widget named `persian_date` for Odoo `date` and
`datetime` fields. Apply it explicitly in a view:

```xml
<field name="date_order" widget="persian_date"/>
<field name="commitment_date" widget="persian_date"/>
```

The widget provides:
- Jalali date entry using Persian, Arabic, or Latin digits.
- A Saturday-first Jalali month grid with month navigation.
- Date and datetime support; datetime values retain the existing local time unless
  a new `HH:mm` value is entered after the date.
- Read-only Jalali display.
- Calendar controls remain clickable while the text input loses focus.
- Datetime input accepts an optional local `HH:mm` value (Persian, Arabic, or Latin
  digits); nonexistent wall times inside a daylight-saving transition gap are rejected
  instead of being silently shifted by Luxon.
- Native Odoo/Luxon values are written back to the record; database and ORM values
  remain canonical Gregorian.

## Important scope boundary

This is an opt-in field widget in the current development milestone. It does not
replace Odoo's default `date`, `datetime`, or `daterange` widgets globally.
Range fields, min/max field options, calendar view navigation, search filters,
imports/exports, and report rendering require dedicated integration and regression
tests before they can be enabled by default.

The pure calendar engine supports Jalali years -61 through 3177. Odoo date values
outside the corresponding conversion range are not supported by this engine and
must be rejected or handled explicitly rather than silently converted.

## Validation

The repository CI checks Python unit tests, JavaScript calendar tests, addon
manifest/assets, QWeb XML well-formedness, and JavaScript syntax. A passing CI run
does not replace an Odoo 19 installation test or browser-level HOOT test.


## Frontend tests

The Jalali field's browser-level unit tests use Odoo 19 HOOT and live under
`shamsi_calendar/static/tests/`. The addon registers them in
`web.assets_unit_tests`; after installing the addon on an Odoo 19 test database,
open `/web/tests` while logged in and filter for `persian_date_field`.

The suite covers Gregorian-to-Jalali rendering, month navigation, day selection,
Jalali Date and DateTime text entry, Gregorian persistence, preservation of the
datetime clock when selecting a new day, daylight-saving gaps, and positive/negative
timezone day boundaries. CI runs this suite in headless Chrome against a clean Odoo 19
database; the job requires the HOOT success signal, so a skipped browser run cannot
be reported as a passing test.
