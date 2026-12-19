# Roadmap

All development takes place on `develop`. `main` is reserved for stable releases.

## Phase 0 — Foundation
- [x] Define product identity and technical addon name.
- [x] Establish project scope and compatibility policy.
- [x] Record architecture and release acceptance criteria.
- [ ] Add contribution, security, and support documentation.
- [x] Add CI for Python, JavaScript, and addon structure.

## Phase 1 — Calendar core
- [x] Select and document algorithm provenance.
- [x] Implement conversion and validation APIs.
- [x] Add shared Python/JavaScript conformance tests using one JSON fixture set.
- [x] Add shared Python/JavaScript conformance tests using one JSON fixture set.
- [ ] Add independent authoritative reference fixtures and boundary tests.
- [ ] Verify leap-year and weekday behavior independently against official fixtures.

## Phase 2 — Odoo 19 integration
- [x] Inspect Odoo 19 Date/Datetime field registry and field component.
- [x] Implement opt-in Jalali Date/Datetime input and display widget.
- [x] Implement Saturday-first Jalali month grid and month navigation.
- [x] Complete timezone-safe Datetime handling and regression tests.
- [ ] Add keyboard navigation and accessibility coverage.
- [x] Add min/max bounds, future-date warnings, time rounding, and show-time/show-seconds options.
- [ ] Add date-range fields, precision options, and remaining native field-option compatibility.
- [ ] Integrate the widget as the default Date/Datetime experience (after regression coverage).

## Phase 3 — Cross-application coverage
- [x] Jalali Calendar View month navigation, week/day headers, and event positioning.
- [x] Jalali month, quarter, and year periods for standard search date filters.
- [ ] Jalali date grouping and aggregation.

- [ ] Import and export.
- [ ] Reports and printable documents.
- [ ] Standard Odoo applications regression matrix.

## Phase 4 — Stabilization
- [ ] Install/upgrade/uninstall tests against Odoo 19.
- [ ] Browser and end-to-end regression suite.
- [ ] Performance and compatibility review.
- [ ] Complete user and developer documentation.
- [ ] Release candidate validation.

## Phase 5 — 1.0.0
- [ ] Satisfy all release acceptance criteria.
- [ ] Publish changelog and release notes.
- [ ] Merge stable release into `main` and tag it.


## Verified status update (2026-12-19)

The audited `develop` branch contains the standalone engines and opt-in Date/Datetime field widget only. User preferences, policy resolution, full Calendar View, search integration, import/export, and application integrations remain unimplemented on this branch. PR #1 is open and its observed HOOT run failed; PR #4 is open and its observed engine/install validation run passed. Neither PR is merged. See [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) for evidence and exact limitations.
