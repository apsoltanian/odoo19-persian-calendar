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
  a new `HH:mm` or configured `HH:mm:ss` value is entered after the date.
- Read-only Jalali display.
- Calendar controls remain clickable while the text input loses focus.
- Datetime input accepts local `HH:mm` or, when `show_seconds` is enabled, `HH:mm:ss`
  values (Persian, Arabic, or Latin digits); nonexistent wall times inside a daylight-saving
  transition gap are rejected instead of being silently shifted by Luxon.
- Native `min_date`, `max_date`, `warn_future`, `rounding`, `show_time`, and `show_seconds`
  options are supported. `rounding` controls picker minute choices only; valid manually
  entered times are not restricted to that interval.
- Native Odoo/Luxon values are written back to the record; database and ORM values
  remain canonical Gregorian.

## Calendar View

The addon registers a Jalali implementation for the standard Odoo `calendar` view:
- Month navigation advances by Jalali months.
- Month grids begin on Saturday and show Persian day numbers.
- Week and day scales use Jalali headers and Persian day labels.
- Standard calendar events continue to use native Gregorian Date/Datetime values.
- The Gregorian mini date picker and year scale are hidden until Persian-aware versions are available.

The original Gregorian implementation remains available under the `calendar_gregorian`
view registry key for diagnostics and compatibility.

## Search date filters

Standard search-view date filters (`<filter date="date_field"/>`) now expose Jalali
month, season/quarter, and year periods. Selected Jalali periods are converted to
Gregorian Date/Datetime domain boundaries before being sent to the ORM. Datetime
boundaries are built in the user's effective browser timezone and serialized using
Odoo's UTC convention. Existing custom date-filter domains are passed through unchanged.

Date grouping/aggregation (for example, grouping records by Jalali month), the
custom filter domain editor's date picker, and saved filters containing manually
authored Gregorian domains are not converted by this integration.

## Important scope boundary

The Date/Datetime field widget remains opt-in; it does not yet replace Odoo's default
`date`, `datetime`, or `daterange` widgets globally. Date-range fields, precision options,
Jalali date grouping, the custom filter editor's date picker, imports/exports, and report
rendering still require dedicated integration and regression tests.

The pure calendar engine supports Jalali years -61 through 3177. Odoo date values
outside the corresponding conversion range are not supported by this engine and
must be rejected or handled explicitly rather than silently converted.

## Validation

The repository CI checks Python unit tests, JavaScript calendar tests, addon
manifest/assets, QWeb XML well-formedness, JavaScript syntax, clean Odoo 19 installation,
and browser-level HOOT tests in headless Chrome.


## Frontend tests

The Jalali field, Calendar View, and Search date-filter browser tests use Odoo 19 HOOT and live under
`shamsi_calendar/static/tests/`. The addon registers them in
`web.assets_unit_tests`; after installing the addon on an Odoo 19 test database,
open `/web/tests` while logged in and filter for `@shamsi_calendar`.

The suite currently contains 20 browser tests and 57 assertions. It covers Gregorian-to-Jalali
rendering, Jalali month/week/day navigation, Persian day numbers, event placement,
Jalali Date and DateTime text entry, Gregorian persistence, min/max bounds, manual datetime entry independent of picker rounding,
show-time/show-seconds options, DST gaps, positive/negative timezone day boundaries,
Jalali search month/quarter/year options, and Gregorian search-domain boundaries. CI runs the suite in headless Chrome against a clean Odoo 19
database and requires the HOOT success signal.
