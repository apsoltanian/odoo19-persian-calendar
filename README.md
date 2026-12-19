# Persian Calendar

A native Persian (Jalali) calendar experience for Odoo 19.

The technical addon name is `shamsi_calendar`; the user-facing name is **Persian Calendar**.

**Status:** Development — not production-ready. The first stable release will be **1.0.0** (Odoo addon version `19.0.1.0.0`). Development happens on `develop`; `main` is reserved for stable releases.

## Current implementation

- Pure Python and JavaScript Jalali/Gregorian calendar engines.
- Odoo 19 OWL field widget `persian_date` for Date and Datetime fields.
- Persian/Arabic/Latin digit input, Saturday-first Jalali month navigation, DST-safe DateTime validation, min/max bounds, time rounding, and native show-time/show-seconds options.
- Read-only Jalali display and canonical Gregorian Odoo record values.
- Standard Odoo Calendar View and the Meetings `attendee_calendar` view use Jalali month/year ranges, Saturday-first grids, Persian day numbers, and Jalali navigation/headers; attendee-specific meeting behavior is preserved. The stock Gregorian mini date picker is hidden in these views.
- Standard search date filters expose Jalali month, season/quarter, and year periods while sending Gregorian Date/Datetime domains to the ORM.

- CI runs Python/JavaScript checks, a clean Odoo 19 install, and 20 HOOT browser tests (57 assertions) in headless Chrome.

The field widget is currently opt-in. Add `widget="persian_date"` to a Date or Datetime field in a view. See [Odoo integration instructions](docs/ODOO_INTEGRATION.md).

## Goals

- Accurate Jalali/Gregorian conversion and calendar calculations.
- Jalali date entry and display throughout the Odoo web client.
- Correct calendar navigation, weekday alignment, and month lengths.
- Timezone-safe DateTime behavior.
- Supported search, import/export, and report localization.
- Automated tests and maintainable extension points.

## Data compatibility policy

Odoo's native `Date` and `Datetime` values remain in their canonical Gregorian representation. Persian Calendar provides Jalali input, display, navigation, and conversion at application boundaries. It does not silently change native database storage semantics.

## Development

Addon source: `shamsi_calendar/`

- [Project scope](docs/PROJECT_SCOPE.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Odoo integration](docs/ODOO_INTEGRATION.md)

## License

LGPL-3.0-or-later.
