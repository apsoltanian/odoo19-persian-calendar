# Project Scope

## Identity
- Display name: **Persian Calendar**
- Canonical technical addon: `persian_calendar`
- Legacy compatibility addon: `shamsi_calendar`
- Target: Odoo 19
- First stable release: 1.0.0 (addon version `19.0.1.0.0`)
- Development branch: `develop`; stable branch: `main`

## Functional requirements

### Calendar engine
- Bidirectional Jalali/Gregorian conversion.
- Correct month lengths, leap-year behavior, weekday calculation, and week layout.
- Documented supported year range and behavior at boundaries.
- Deterministic results independent of host locale.

### Calendar preference and policy
- Gregorian, Jalali, and Auto are selectable independently of UI language.
- Users can override the default policy.
- Administrators can configure default policy.
- Default policy: Persian-language users → Gregorian; English-language users outside Canada → Jalali; Canada region → Gregorian.
- Policy resolution must define precedence when language and region disagree and must be deterministic and tested.

### Odoo web client
- Jalali and Gregorian input/display for native Date fields.
- Jalali and Gregorian date/time input/display for native Datetime fields, respecting user timezone.
- Calendar navigation and event positioning.
- Consistent behavior in supported form, list, kanban, search, and dashboard surfaces.
- Preserve keyboard entry, accessibility, validation, and empty values.

### Data exchange and output
- Persian date parsing for supported import paths.
- Defined Jalali/Gregorian behavior for export.
- Search domains and business calculations preserve native Odoo semantics.
- Reports and printable documents display the selected calendar where safely supported.

### Compatibility
- Preserve native Odoo Date/Datetime ORM and storage semantics.
- Do not rewrite existing database dates.
- Avoid broad monkey-patching.
- No dependency on a specific company, deployment, database, or external service.
- Preserve the old `shamsi_calendar` technical addon as a compatibility bridge during the transition.

## 1.0.0 acceptance criteria
1. Conversion tests pass against an independent reference dataset.
2. Leap years, month boundaries, weekday alignment, and supported year limits are tested.
3. Supported Odoo 19 Date/Datetime widgets pass browser tests.
4. Calendar navigation and event positioning work across month/year boundaries.
5. Search, filters, import/export, and report support levels are documented and tested.
6. Datetime timezone and daylight-saving transitions are covered.
7. Install, upgrade, uninstall, and clean-database tests pass, including the legacy-module upgrade path.
8. No known critical/high-severity defects remain.
9. Documentation, limitations, and migration notes are complete.

## Out of scope for 1.0.0
- Replacing PostgreSQL/Odoo native date storage with Jalali values.
- Claiming compatibility with untested third-party addons.
- Changing accounting calculations to use a non-Gregorian internal representation.

## Current implementation boundary

The canonical package is `persian_calendar/`. The old `shamsi_calendar/` addon is a dependency bridge only. The conversion engines and an opt-in Date/Datetime widget exist; the full dual-calendar framework, preferences, policy resolver, app integrations, and data-exchange adapters remain to be implemented and independently tested.
