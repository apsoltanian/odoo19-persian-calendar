# Architecture

## Design principle
Persian Calendar is a presentation and input localization layer around Odoo's native date model. It must not redefine ORM or database date semantics.

## Representation boundaries

| Boundary | Representation |
|---|---|
| User-facing date input/display | Jalali |
| Calendar navigation | Jalali |
| Native Odoo Date | Gregorian |
| Native Odoo Datetime | Odoo canonical datetime convention |
| PostgreSQL native date/timestamp | Odoo-compatible values |
| Search domains/business calculations | Native Odoo semantics |

Conversions occur at explicit, tested boundaries.

## Planned layers

### Calendar core
A pure-Python Jalali implementation independent of Odoo runtime, browser locale, and system timezone. It exposes conversion, validation, month-length, leap-year, and weekday operations through a small documented API.

### Server integration
Thin Odoo adapters for parsing, validation, serialization, and supported import/report paths. Native ORM behavior is preserved.

### Web client
Odoo 19-native JavaScript/OWL components and field registrations. Integration points must be verified against actual Odoo 19 APIs; avoid private APIs where possible.

### Views and assets
Narrowly scoped XML inheritance and asset bundles. Do not globally replace unrelated widgets without a compatibility justification.

### Tests
- Pure Python calendar-core unit tests.
- Odoo transaction and module lifecycle tests.
- JavaScript unit tests.
- Browser tests for date widgets and calendar interactions.
- Timezone and boundary regression fixtures.

## Datetime and timezone
A Datetime is an instant. Convert it to a Jalali civil date using the user's effective timezone at the presentation boundary. Keep the stored instant in Odoo's canonical representation. Test UTC offsets, midnight crossings, and daylight-saving transitions.

## Compatibility policy
Prefer documented Odoo 19 extension points. Every override must have a narrow target, documented rationale, regression test, and known limitations.

## Versioning
The first stable Odoo 19 addon version is `19.0.1.0.0`, corresponding to product release `1.0.0`. Development builds are pre-release and not production-ready.


## Audit status (2026-12-19)

The audited `develop` commit is `9ffecd69eb9050945e7d466af233d55a2238f226`. The current addon directory and technical name are `shamsi_calendar`, while the product directive requests `persian_calendar`. Treat this as a migration/compatibility decision; do not rename the package casually.

The current implementation has separate Python Borkowski and JavaScript `jalaali-js` engines. A shared JSON conformance fixture is now consumed by both runtime test suites. It checks selected conversions, invalid dates, weekdays, and month lengths. This detects drift for tested vectors but does not establish full equivalence or independent authoritative accuracy; broader reference and boundary fixtures remain required. The Odoo integration is only an opt-in `persian_date` Date/Datetime widget. User preferences, Auto policy, calendar abstraction, Calendar View, search, import/export, and app integrations are not present on this branch. See [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) for the full audit.
