# Implementation Status

Audit date: 2026-12-19  
Repository: `apsoltanian/odoo19-persian-calendar`  
Target: Odoo 19 Community Edition  
Development branch: `develop`  
Stable branch: `main`  
Last validated implementation commit: `167ac89616eeeb4614511443101ca92c921bd80fb67746820fc5d3c244175777`  
Validation run: [GitHub Actions #197](https://github.com/apsoltanian/odoo19-persian-calendar/actions/runs/50471300466) — SUCCESS

## Executive summary

The product and canonical technical addon identity are now aligned:

- Product name: **Persian Calendar**
- Canonical Odoo addon: `persian_calendar`
- Legacy compatibility addon: `shamsi_calendar`

The implementation was moved into `persian_calendar/`. The former technical module remains as a minimal dependency bridge. CI has verified both a clean Odoo 19 installation and an upgrade of a disposable database installed with the previous `shamsi_calendar` implementation. The upgrade test confirms that both module records remain installed and a pre-existing business-data sentinel survives.

This is a naming and compatibility milestone, not completion of the full dual-calendar product. The calendar preference system, regional policy resolver, full Calendar View, search integration, import/export, reports, and broad application coverage remain incomplete.

## Repository and branch safety

| Item | Verified state |
|---|---|
| Repository | `apsoltanian/odoo19-persian-calendar` |
| Default branch | `main` |
| Development branch | `develop` |
| Validated develop commit | `167ac89616eeeb4614511443101ca92c921bd80fb67746820fc5d3c244175777` |
| Main branch | Unchanged at `d9a445670ebfaa0ff702fc97daf69b0929d9f3b0ad4c6737d3259f61695f1bcc` |
| Local working tree | Not inspected; no local clone was available |
| Production database | Not accessed or modified |

All implementation changes in this milestone were committed to `develop`. No merge to `main` was performed.

## Addon identity and migration

| Concern | Current state |
|---|---|
| Product display name | Persian Calendar |
| Canonical addon directory | `persian_calendar/` |
| Canonical technical name | `persian_calendar` |
| Legacy directory | `shamsi_calendar/` |
| Legacy module role | Thin compatibility bridge; depends on `persian_calendar` |
| Legacy duplicate models/assets/business logic | None |
| Fresh installation | Install `persian_calendar` |
| Existing database | Upgrade `shamsi_calendar`; keep the bridge installed while dependents may require it |

The migration strategy and operator instructions are documented in [MODULE_RENAME.md](MODULE_RENAME.md). The compatibility bridge must not be removed casually. Its eventual removal is a separate migration requiring additional dependent-addon and uninstall coverage.

## Feature status

| Feature | Status | Notes |
|---|---|---|
| Python Jalali engine | Partial | Borkowski-based engine; bounded supported range -61 through 3177. |
| JavaScript Jalali engine | Partial | Adapter around vendored `jalaali-js` 2.0.1. |
| Python/JavaScript parity | Partial | Shared JSON fixtures cover selected conversions, invalid dates, weekdays, and month lengths; independent authoritative fixtures are still required. |
| Date field | Partial | Opt-in OWL `persian_date` widget. |
| Datetime field | Partial | Opt-in widget; broad timezone/DST and option compatibility still need work. |
| Canonical addon rename | Implemented | Implementation now lives in `persian_calendar`. |
| Legacy compatibility bridge | Implemented | Thin `shamsi_calendar` addon depends on canonical module. |
| Clean Odoo 19 installation | Verified | Included in CI run #197. |
| Existing legacy-module upgrade | Verified in disposable CI database | Previous module installed from the audit baseline, then upgraded through the compatibility bridge. |
| Business-data preservation check | Verified in disposable CI database | A pre-upgrade `res.partner` sentinel remained after upgrade. |
| User calendar preference | Not implemented | Gregorian/Jalali/Auto per-user setting is still required. |
| Regional/admin policy resolver | Not implemented | Canada and language defaults are not implemented. |
| Full Jalali Calendar View | Not implemented on develop | Work in PR #1 remains unmerged and must be independently reviewed/tested. |
| Search date filters | Not implemented on develop | Work in PR #1 remains unmerged. |
| Import/export | Not implemented | Requires explicit calendar-aware format and parsing tests. |
| Reports/PDF/Excel | Not implemented | No implementation or tests. |
| Time Off/HR/accounting/application integrations | Not implemented | Requires a supported-app regression matrix. |
| Default native field replacement | Not implemented | Widget remains opt-in. |
| HOOT/browser suite on develop | Not implemented | CI currently verifies Python/JS and Odoo install/upgrade, not browser interaction. |
| Uninstall lifecycle | Not verified | Must be tested on disposable databases before release. |
| Security and update management | Not implemented | Deferred until core behavior and lifecycle are stable. |

## CI evidence

| Run | Commit/area | Result |
|---|---|---|
| #176 | Read-only CI workflow baseline | SUCCESS — Python, JavaScript, clean Odoo 19 install |
| #181 | Canonical addon package and legacy bridge | SUCCESS |
| #182 | JavaScript template namespace update | SUCCESS |
| #183 | XML template namespace update | SUCCESS |
| #197 | Full naming/compatibility milestone | SUCCESS — Python, JavaScript, install old addon on Odoo 19, create business-data sentinel, upgrade old module through bridge, assert both modules installed and sentinel preserved, clean Odoo 19 install |

Several intermediate runs while constructing the disposable migration test failed because of test-harness quoting/transaction issues. Those harness issues were corrected. The final validated run is #197; earlier failed runs are not counted as successful evidence.

The workflow retains read-only repository permissions and does not publish generated vendor files back to the branch.

## Open pull requests

- PR #1 — Calendar/Date/Datetime/Search integration: remains open and unmerged. Its previously observed HOOT run #159 failed because the search test referenced an undefined `discuss.channel` mock model. Do not count this work as part of `develop` until reviewed and merged.
- PR #4 — Standalone engine validation: remains open and unmerged. Its observed validation run #167 passed Python, JavaScript, and clean Odoo 19 installation checks.

## Remaining priorities

1. Expand independent authoritative calendar fixtures and historical/boundary tests.
2. Implement persistent Gregorian/Jalali/Auto user preferences independently of language.
3. Implement and test deterministic admin-configurable regional/language defaults.
4. Review and integrate Calendar View/Search work only after browser tests pass.
5. Implement calendar-aware import/export and supported report behavior.
6. Build a standard Odoo application compatibility matrix.
7. Add browser HOOT, uninstall, and broader lifecycle/security tests before release.

## Important limitation

The successful CI upgrade test proves the compatibility bridge can upgrade a disposable database from the previous addon revision while preserving the tested partner sentinel. It does not prove compatibility with every third-party addon, every custom database record, or a live production deployment. Always take a consistent database and filestore backup before applying the migration to a real Odoo instance.
