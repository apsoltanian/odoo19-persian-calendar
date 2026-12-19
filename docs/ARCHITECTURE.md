# Architecture

## Design principle

Persian Calendar is a presentation and input localization layer around Odoo's native date model. It must not redefine ORM or database date semantics.

## Representation boundaries

| Boundary | Representation |
|---|---|
| User-facing date input/display | Selected calendar (Gregorian or Jalali) |
| Calendar navigation | Selected calendar |
| Native Odoo Date | Gregorian |
| Native Odoo Datetime | Odoo canonical datetime convention |
| PostgreSQL native date/timestamp | Odoo-compatible values |
| Search domains/business calculations | Native Odoo semantics |

Conversions occur at explicit, tested boundaries.

## Planned layers

### Calendar core
A pure-Python and JavaScript calendar engine independent of Odoo runtime, browser locale, and system timezone. It exposes conversion, validation, month-length, leap-year, and weekday operations through a small documented API. Both runtimes consume shared conformance fixtures; independent authoritative reference data and broader boundary coverage remain required.

### Server integration
Thin Odoo adapters for parsing, validation, serialization, preferences, policy resolution, and supported import/report paths. Native ORM behavior is preserved.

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
- Disposable-database install, upgrade, and uninstall tests.

## Datetime and timezone

A Datetime is an instant. Convert it to a Jalali or Gregorian civil date using the user's effective timezone at the presentation boundary. Keep the stored instant in Odoo's canonical representation. Test UTC offsets, midnight crossings, and daylight-saving transitions.

## Compatibility policy

Prefer documented Odoo 19 extension points. Every override must have a narrow target, documented rationale, regression test, and known limitations.

## Technical addon identity

The canonical implementation package is `persian_calendar/`. The previous technical name `shamsi_calendar` remains as a minimal compatibility addon whose only runtime responsibility is depending on `persian_calendar`. It must not duplicate models, assets, or business logic. Existing databases must upgrade the old module rather than uninstall it; see [MODULE_RENAME.md](MODULE_RENAME.md).

## Versioning

The first stable Odoo 19 addon version is `19.0.1.0.0`, corresponding to product release `1.0.0`. Development builds are pre-release and not production-ready.

## Verified baseline

- Repository: `apsoltanian/odoo19-persian-calendar`.
- Development branch: `develop`; stable branch: `main`.
- The implementation package has been moved to `persian_calendar/`; the legacy bridge is retained.
- Python and JavaScript engines have a shared JSON conformance fixture set. This checks selected vectors but does not establish full equivalence or independent authoritative accuracy.
- The canonical field widget remains opt-in.
- User preferences, configurable Auto policy, global default field integration, complete Calendar View, search, import/export, and app integrations are not yet part of the verified canonical implementation.
- Clean install and legacy-upgrade lifecycle coverage is still required before production use.

See [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) for commit-specific CI evidence and limitations.
