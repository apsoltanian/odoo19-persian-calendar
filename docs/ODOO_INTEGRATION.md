# Odoo 19 integration

The canonical addon is `persian_calendar`. Existing databases upgrading from the former `shamsi_calendar` technical name must follow [the compatibility migration guide](MODULE_RENAME.md).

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
manifest/assets, QWeb XML well-formedness, JavaScript syntax, and Odoo 19 addon
installation. The migration workflow also upgrades a disposable database from the
previous `shamsi_calendar` implementation and checks that both module records and a
business-data sentinel survive. Passing CI does not replace browser-level HOOT tests
or validation against a real deployment.
