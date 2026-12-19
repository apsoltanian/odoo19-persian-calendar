# Project Scope

## Identity
- Display name: **Persian Calendar**
- Technical addon: `shamsi_calendar`
- Target: Odoo 19
- First stable release: 1.0.0 (addon version `19.0.1.0.0`)
- Development branch: `develop`; stable branch: `main`

## Functional requirements

### Calendar engine
- Bidirectional Jalali/Gregorian conversion.
- Correct month lengths, leap-year behavior, weekday calculation, and week layout.
- Documented supported year range and behavior at boundaries.
- Deterministic results independent of host locale.

### Odoo web client
- Jalali input and display for native Date fields.
- Jalali date/time input and display for native Datetime fields, respecting user timezone.
- Jalali calendar navigation and event positioning.
- Consistent behavior in supported form, list, kanban, search, and dashboard surfaces.
- Preserve keyboard entry, accessibility, validation, and empty values.

### Data exchange and output
- Persian date parsing for supported import paths.
- Defined Jalali/Gregorian behavior for export.
- Search domains and business calculations preserve native Odoo semantics.
- Reports and printable documents display Jalali dates where safely supported.

### Compatibility
- Preserve native Odoo Date/Datetime ORM and storage semantics.
- Do not rewrite existing database dates.
- Avoid broad monkey-patching.
- No dependency on a specific company, deployment, database, or external service.

## 1.0.0 acceptance criteria
1. Conversion tests pass against an independent reference dataset.
2. Leap years, month boundaries, weekday alignment, and supported year limits are tested.
3. Supported Odoo 19 Date/Datetime widgets pass browser tests.
4. Calendar navigation and event positioning work across month/year boundaries.
5. Search, filters, import/export, and report support levels are documented and tested.
6. Datetime timezone and daylight-saving transitions are covered.
7. Install, upgrade, uninstall, and clean-database tests pass.
8. No known critical/high-severity defects remain.
9. Documentation, limitations, and migration notes are complete.

## Out of scope for 1.0.0
- Replacing PostgreSQL/Odoo native date storage with Jalali values.
- Claiming compatibility with untested third-party addons.
- Changing accounting calculations to use a non-Gregorian internal representation.


## Audit clarification (2026-12-19)

The repository currently ships its addon from `shamsi_calendar/`, so its technical name is `shamsi_calendar`; the requested name `persian_calendar` is not yet reflected in code. Any transition must preserve Odoo module identity and installed database compatibility.

The audited `develop` branch currently provides an opt-in Jalali Date/Datetime widget and standalone conversion engines. It does not yet implement independent user preferences, regional defaults, full Jalali Calendar View, search, import/export, or application integrations. See [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) for the verified feature matrix and CI evidence.
