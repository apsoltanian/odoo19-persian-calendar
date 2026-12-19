# Persian Calendar

A native Persian (Jalali) calendar experience for Odoo 19.

**Product:** Persian Calendar  
**Canonical technical addon:** `persian_calendar`  
**Legacy compatibility addon:** `shamsi_calendar` (upgrade bridge only)

**Status:** Development — not production-ready. The first stable product release is **1.0.0**. Development happens on `develop`; `main` is reserved for stable releases.

## Current implementation

- Pure Python and JavaScript Jalali/Gregorian calendar engines.
- Odoo 19 OWL field widget `persian_date` for Date and Datetime fields.
- Persian/Arabic/Latin digit input and Saturday-first Jalali month navigation.
- Read-only Jalali display and canonical Gregorian Odoo record values.
- CI checks for the calendar engines, addon manifest/assets, QWeb XML, JavaScript syntax, and Odoo 19 installation through the legacy compatibility bridge.

The field widget is currently opt-in. Add `widget="persian_date"` to a Date or Datetime field in a view. See [Odoo integration instructions](docs/ODOO_INTEGRATION.md).

## Goals

- Accurate Jalali/Gregorian conversion and calendar calculations.
- Independent per-user Gregorian/Jalali/Auto preference.
- Configurable regional/company policy defaults.
- Jalali date entry and display throughout supported Odoo web-client surfaces.
- Correct calendar navigation, weekday alignment, and month lengths.
- Timezone-safe DateTime behavior.
- Supported search, import/export, and report localization.
- Automated lifecycle, browser, and compatibility tests.

## Data compatibility policy

Odoo's native `Date` and `Datetime` values remain in their canonical Gregorian representation. Persian Calendar provides Jalali input, display, navigation, and conversion at application boundaries. It does not silently change native database storage semantics.

## Addon migration

The implementation now lives in `persian_calendar/`. The old `shamsi_calendar/` technical module remains as a thin dependency bridge so existing databases and third-party addons that depend on the old technical name are not abruptly broken. New installations should install `persian_calendar`. Existing databases must follow [the migration guide](docs/MODULE_RENAME.md); do not uninstall the legacy bridge as a shortcut.

## Development

- [Project scope](docs/PROJECT_SCOPE.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Odoo integration](docs/ODOO_INTEGRATION.md)
- [Technical module migration](docs/MODULE_RENAME.md)

## License

LGPL-3.0-or-later.
