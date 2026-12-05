# Roadmap

All development takes place on `develop`. `main` is reserved for stable releases.

## Phase 0 — Foundation
- [x] Define product identity and technical addon name.
- [x] Establish project scope and compatibility policy.
- [x] Record architecture and release acceptance criteria.
- [ ] Add contribution, security, and support documentation.
- [ ] Add CI for Python, JavaScript, and addon structure.

## Phase 1 — Calendar core
- [ ] Select and document algorithm provenance.
- [x] Implement conversion and validation APIs.
- [ ] Add independent authoritative reference fixtures and boundary tests.
- [ ] Verify leap-year and weekday behavior independently against official fixtures.

## Phase 2 — Odoo 19 integration
- [ ] Inspect Odoo 19 date/datetime field and calendar implementations.
- [ ] Implement Jalali date input and display.
- [ ] Implement timezone-safe Datetime behavior.
- [ ] Implement Jalali calendar navigation and event positioning.
- [ ] Add keyboard, accessibility, and localization coverage.

## Phase 3 — Cross-application coverage
- [ ] Search and date filters.
- [ ] Import and export.
- [ ] Reports and printable documents.
- [ ] Standard Odoo applications regression matrix.

## Phase 4 — Stabilization
- [ ] Install/upgrade/uninstall tests.
- [ ] Browser and end-to-end regression suite.
- [ ] Performance and compatibility review.
- [ ] Complete user and developer documentation.
- [ ] Release candidate validation.

## Phase 5 — 1.0.0
- [ ] Satisfy all release acceptance criteria.
- [ ] Publish changelog and release notes.
- [ ] Merge stable release into `main` and tag it.
