# Roadmap

All development takes place on `develop`. `main` is reserved for stable releases.

## Phase 0 — Foundation
- [x] Define product identity and canonical technical addon name.
- [x] Establish project scope and compatibility policy.
- [x] Record architecture and release acceptance criteria.
- [ ] Add contribution, security, and support documentation.
- [x] Add CI for Python, JavaScript, and addon structure.
- [x] Move implementation package to `persian_calendar` and retain a legacy `shamsi_calendar` dependency bridge.
- [x] Verify upgrade of a disposable database installed with the old module, including a business-data preservation sentinel.

## Phase 1 — Calendar core
- [x] Select and document algorithm provenance.
- [x] Implement conversion and validation APIs.
- [x] Add shared Python/JavaScript conformance tests using one JSON fixture set.
- [x] Add the official University of Tehran leap-year reference dataset (1206–1498 AP).
- [x] Verify all 293 official leap-year markers and corresponding Esfand lengths in Python and JavaScript.
- [ ] Add independently verified exact Gregorian/Jalali conversion fixtures; the official table's Gregorian date column needs reconciliation.
- [ ] Add independent weekday, historical, and supported-range boundary fixtures.
- [ ] Verify conversion accuracy across the full claimed computational range, or narrow the documented supported range to what can be independently validated.

## Phase 2 — Odoo 19 integration
- [x] Inspect Odoo 19 Date/Datetime field registry and field component.
- [x] Implement opt-in Jalali Date/Datetime input and display widget.
- [x] Implement Saturday-first Jalali month grid and month navigation.
- [ ] Complete timezone-safe Datetime handling and regression tests.
- [ ] Add keyboard navigation and accessibility coverage.
- [ ] Add range, min/max, precision, and other native field-option compatibility.
- [ ] Implement persistent Gregorian/Jalali/Auto user preferences.
- [ ] Implement configurable, deterministic regional/language default policy.
- [ ] Integrate the selected calendar into the default Date/Datetime experience after regression coverage.

## Phase 3 — Cross-application coverage
- [ ] Jalali/Gregorian Calendar View navigation and event positioning.
- [ ] Search and date filters.
- [ ] Import and export.
- [ ] Reports and printable documents.
- [ ] Standard Odoo applications regression matrix.

## Phase 4 — Stabilization
- [ ] Install/upgrade/uninstall tests against Odoo 19, including legacy module migration.
- [ ] Browser and end-to-end regression suite.
- [ ] Performance and compatibility review.
- [ ] Complete user and developer documentation.
- [ ] Release candidate validation.

## Phase 5 — 1.0.0
- [ ] Satisfy all release acceptance criteria.
- [ ] Publish changelog and release notes.
- [ ] Merge stable release into `main` and tag it.
