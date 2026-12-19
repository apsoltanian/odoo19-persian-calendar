# Implementation Status

Audit date: 2026-12-19  
Repository: `apsoltanian/odoo19-persian-calendar`  
Target: Odoo 19 Community Edition  
Development branch: `develop`  
Stable branch: `main`  
Validated calendar-core code commit: `3e3f3c1ada8562b4e18af6ebd9768b181bfa187f8d640390766e477ca884764a`  
Validated documentation commit: `b9c9efeb0cd55fbaff412f0921284617cbac8d27f2ff65ecc7db2ce0e2d483c7`  
Validation runs: [GitHub Actions #206](https://github.com/apsoltanian/odoo19-persian-calendar/actions/runs/50500231469) and [#207](https://github.com/apsoltanian/odoo19-persian-calendar/actions/runs/50500241668) — SUCCESS

## Executive summary

The product and canonical technical addon identity are aligned:

- Product name: **Persian Calendar**
- Canonical Odoo addon: `persian_calendar`
- Legacy compatibility addon: `shamsi_calendar`

The previous technical module remains as a minimal dependency bridge. CI has verified clean Odoo 19 installation and upgrade of a disposable database installed with the previous `shamsi_calendar` implementation, including preservation of a pre-existing business-data sentinel.

The calendar-core validation now includes an independent official leap-year dataset: all 293 years from 1206 through 1498 match the Calendar Center, Institute of Geophysics, University of Tehran's published leap-year markers. Both Python and JavaScript suites consume this dataset and verify Esfand length.

This is a meaningful validation milestone, not completion of the full dual-calendar product. Exact Gregorian/Jalali conversion references, independent weekday fixtures, and the full computational year range still need further verification. User preferences, regional policy, full Calendar View, search, import/export, reports, and broad application coverage remain incomplete.

## Repository and branch safety

| Item | Verified state |
|---|---|
| Repository | `apsoltanian/odoo19-persian-calendar` |
| Default branch | `main` |
| Development branch | `develop` |
| Validated code commit | `3e3f3c1ada8562b4e18af6ebd9768b181bfa187f8d640390766e477ca884764a` |
| Validated documentation commit | `b9c9efeb0cd55fbaff412f0921284617cbac8d27f2ff65ecc7db2ce0e2d483c7` |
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
| Python Jalali engine | Partial | Borkowski-based engine; computational range -61 through 3177. |
| JavaScript Jalali engine | Partial | Adapter around vendored `jalaali-js` 2.0.1. |
| Python/JavaScript parity | Partial | Shared conversion/validation fixtures plus the same official leap-year dataset. |
| Official leap-year reference | Verified for 1206–1498 | All 293 official leap-year markers match; both runtimes test Esfand length against the markers. |
| Exact Gregorian conversion reference | Incomplete | The official table's Gregorian date column is not used as an oracle because some entries conflict with independently corroborated civil dates. A separate verified date dataset is required. |
| Independent weekday reference | Incomplete | Current weekday tests are not yet checked against a separate authoritative dataset. |
| Full computational range | Not independently verified | Official leap-year table covers 1206–1498 only; algorithmic support claims do not imply authoritative verification across -61..3177. |
| Date field | Partial | Opt-in OWL `persian_date` widget. |
| Datetime field | Partial | Opt-in widget; broad timezone/DST and option compatibility still need work. |
| Canonical addon rename | Implemented | Implementation now lives in `persian_calendar`. |
| Legacy compatibility bridge | Implemented | Thin `shamsi_calendar` addon depends on canonical module. |
| Clean Odoo 19 installation | Verified | Included in CI runs #197, #206, and #207. |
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
| HOOT/browser suite on develop | Not implemented | CI verifies Python/JS and Odoo install/upgrade, not browser interaction. |
| Uninstall lifecycle | Not verified | Must be tested on disposable databases before release. |
| Security and update management | Not implemented | Deferred until core behavior and lifecycle are stable. |

## CI evidence

| Run | Commit/area | Result |
|---|---|---|
| #176 | Read-only CI workflow baseline | SUCCESS — Python, JavaScript, clean Odoo 19 install |
| #181–#183 | Canonical addon package and template namespace | SUCCESS |
| #197–#198 | Naming and compatibility migration | SUCCESS — clean install, legacy upgrade, module-state and business-data preservation checks |
| #206 | Official leap-year fixture and Python/JS test integration | SUCCESS — Python, JavaScript, legacy upgrade, clean Odoo 19 install |
| #207 | Calendar engine reference documentation | SUCCESS — Python, JavaScript, legacy upgrade, clean Odoo 19 install |

The exact-date test attempt exposed a reference-data problem: the official PDF's Gregorian date column includes entries that do not match independently corroborated civil Nowruz dates. The project therefore stopped using that column as a conversion oracle and retained only the official leap-year markers, whose 293 assertions match the current engine. This discrepancy is documented in [CALENDAR_ENGINE.md](CALENDAR_ENGINE.md).

The workflow retains read-only repository permissions and does not publish generated vendor files back to the branch.

## Open pull requests

- PR #1 — Calendar/Date/Datetime/Search integration: remains open and unmerged. Its previously observed HOOT run #159 failed because the search test referenced an undefined `discuss.channel` mock model. Do not count this work as part of `develop` until reviewed and merged.
- PR #4 — Standalone engine validation: remains open and unmerged. Its observed validation run #167 passed Python, JavaScript, and clean Odoo 19 installation checks.

## Remaining priorities

1. Build an independently verified Gregorian/Jalali date fixture set, separate from the official leap-year markers.
2. Add independent weekday and month-boundary reference cases.
3. Investigate the exact Gregorian date discrepancies in the University of Tehran table before relying on its date column.
4. Verify the algorithm over additional historical and boundary ranges; keep the computational and verified ranges distinct.
5. Implement persistent Gregorian/Jalali/Auto user preferences independently of language.
6. Implement and test deterministic admin-configurable regional/language defaults.
7. Review and integrate Calendar View/Search work only after browser tests pass.
8. Implement calendar-aware import/export and supported report behavior.
9. Build a standard Odoo application compatibility matrix.
10. Add browser HOOT, uninstall, and broader lifecycle/security tests before release.

## Important limitation

The successful CI upgrade test proves the compatibility bridge can upgrade a disposable database from the previous addon revision while preserving the tested partner sentinel. It does not prove compatibility with every third-party addon, every custom database record, or a live production deployment. Always take a consistent database and filestore backup before applying the migration to a real Odoo instance.
