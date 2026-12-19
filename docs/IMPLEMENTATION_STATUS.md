# Implementation Status

Audit date: 2026-12-19  
Audited branch: `develop`  
Audit baseline commit: `9ffecd69eb9050945e7d466af233d55a2238f226`  
Verified code/CI baseline: `3c98537894edd543dbbc668d09b471af7a7172def22e028c77890428cb277c83` (read-only workflow; run #176)  
Target: Odoo 19 Community Edition

## Executive summary

The audited branch contains standalone Python and JavaScript Jalali engines plus an opt-in OWL Date/Datetime field widget. It is a development baseline, not the dual-calendar framework in the project directive and not production-ready.

The major missing areas are persistent independent user preferences (Gregorian/Jalali/Auto), configurable policy resolution, calendar abstraction, full Jalali Calendar View, search integration, import/export, application integrations, lifecycle safety tests, and comprehensive browser coverage.

Open PRs contain additional work, but neither is merged into `develop`; their code is not counted as delivered on the audited branch.

## Repository audit

| Area | Verified result |
|---|---|
| Repository | Public: `apsoltanian/odoo19-persian-calendar` |
| Default branch | `main` |
| Target branch | `develop`; 90 commits ahead of `main` at audit time |
| Audited head | `9ffecd69eb9050945e7d466af233d55a2238f226` |
| Addon path/name | `shamsi_calendar/` / `shamsi_calendar` |
| Requested technical name | `persian_calendar` — unresolved mismatch |
| Manifest | Version `19.0.1.0.0`; depends on `base` and `web` |
| Python | Borkowski-based engine; Odoo models package is empty |
| JavaScript | Adapter around vendored `jalaali-js` 2.0.1 |
| UI | One opt-in OWL Date/Datetime widget and template |
| Tests | Python engine/static-structure tests; Node engine tests |
| CI | Python/Node checks and clean Odoo 19 addon-install job |
| Local working tree | NOT INSPECTED; no local clone was available |

## Feature status

| Feature | Status | Evidence / limitation |
|---|---|---|
| Python Jalali engine | Partial | Conversion, validation, leap year, month length, weekday, arithmetic, parsing, formatting; independent reference fixtures incomplete. |
| JavaScript Jalali engine | Partial | Vendored `jalaali-js` adapter and Node tests exist. |
| Python/JavaScript parity | Partial | Both runtimes consume the same JSON conformance fixtures; coverage is limited to selected vectors and does not replace independent authoritative references. |
| User calendar preference | Not implemented | No persistent Gregorian/Jalali/Auto setting. |
| Regional/company/work-location policy | Not implemented | No policy model or admin configuration. |
| Language-based defaults | Not implemented | No resolver. |
| Calendar abstraction | Not implemented | UI calls Jalali-specific APIs directly. |
| Date field | Partial | Opt-in `persian_date` field registry entry. |
| Datetime field | Partial | Opt-in widget exists; broad timezone/DST proof absent on develop. |
| Default native field replacement | Not implemented | Widget is explicitly opt-in. |
| Full Jalali Calendar View | Not implemented | No Calendar View extension in develop. |
| Meetings attendee calendar | Not implemented | No attendee calendar integration in develop. |
| Search filters | Not implemented | No search integration in develop. |
| List/kanban/global consistency | Not implemented | No framework-wide integration. |
| Time Off/HR/accounting/sales/etc. | Not implemented | No app-specific integrations or compatibility tests. |
| Import/export | Not implemented | No adapters in develop. |
| Reports/PDF/Excel | Not implemented | No implementation or tests. |
| Install test | Partial | Clean Odoo 19 installation job exists. |
| Upgrade/uninstall/data preservation | Not implemented | No disposable-database lifecycle suite. |
| HOOT/browser suite | Not implemented on develop | The audited tree has no HOOT suite. |
| Security review/docs | Not implemented | No SECURITY.md or threat review. |
| Update management | Not implemented | Correctly deferred. |

## Code-level observations

1. The technical addon name conflicts with the directive. Renaming an Odoo module can affect module identity and installed databases; do not rename without a compatibility/migration plan.
2. Python implements Borkowski directly while JavaScript wraps upstream `jalaali-js`. Shared JSON conformance fixtures now run in both test suites, but coverage remains finite and independent authoritative references are still required.
3. The current field widget is opt-in and does not provide user-wide calendar settings or globally replace native fields.
4. The develop tree has no Calendar View, search, import, or export implementation.
5. The original CI workflow granted `contents: write` and wrote generated vendored files back to develop on push. Commit `3c98537894edd543dbbc668d09b471af7a7172def22e028c77890428cb277c83` removed this behavior: CI now requests `contents: read` and no longer mutates the branch.
6. Clean addon installation does not prove browser behavior, preference resolution, Calendar View behavior, timezone correctness, lifecycle safety, or uninstall safety.

## Open pull requests (not merged)

### PR #1 — Add Jalali Date/Datetime, Calendar, and Search Views
- Open draft PR targeting `develop`.
- Adds field hardening, Calendar View/attendee calendar work, search filters, and import-date parsing.
- Observed CI run #159 failed: Python and JavaScript jobs passed; the Odoo HOOT job failed because the search-filter test referenced an undefined `discuss.channel` mock model.
- Review and fix the failing browser test, then rerun the full suite before considering the branch.

### PR #4 — Validate standalone Jalali engine (layer 1)
- Open PR targeting `develop`.
- Observed CI run #167 succeeded: Python/JavaScript checks and clean Odoo 19 addon installation passed.
- This is engine-layer validation, not delivery of the full dual-calendar framework.
- Its green run applies to its PR head, not the audited develop head.

No PR was merged and `main` was not modified during this audit.

## CI evidence

| Run | Commit/PR | Result | Executed checks |
|---|---|---|---|
| #159 | PR #1 head | FAILURE | Python and JS passed; HOOT search-filter test failed on missing mock model `discuss.channel`. |
| #167 | PR #4 head | SUCCESS | Python and JS passed; clean Odoo 19 addon installation passed. |
| #168 | Audit documentation commit | SUCCESS | Python, JS, and clean Odoo 19 addon installation passed. |
| #173 | Shared Python fixture test commit | SUCCESS | Python and JS checks plus clean Odoo 19 addon installation passed. |
| #174 | Shared JavaScript fixture test commit | SUCCESS | Python and JS checks plus clean Odoo 19 addon installation passed. |
| #175 | Engine documentation commit | SUCCESS | Python, JS, and clean Odoo 19 addon installation passed. |
| #172 | Shared fixture introduction | FAILURE | Python/JS and clean Odoo install passed; the old publish-generated-files step failed. This side effect was removed from the workflow. |

Run #176 completed successfully after the workflow was made read-only: Python checks, JavaScript checks, and clean Odoo 19 addon installation all passed. All results are tied to the exact commit shown by each run; no claim is made that all project requirements passed.

## First safe priorities

1. Resolve the technical addon-name compatibility plan.
2. Add independent authoritative calendar reference fixtures and broader historical/boundary tests.
3. Fix and rerun PR #1's failing HOOT test before considering Calendar/Search integration.
4. Implement persistent user preferences and deterministic Auto policy as a separate milestone.
5. Extend CI with HOOT, lifecycle, timezone, and regression coverage.

## Not verified

- Local Git working-tree status.
- Runtime behavior on the STIHVAC Odoo database.
- Browser behavior in the deployed instance.
- Upgrade/uninstall safety and preservation of unrelated production data.
- Compatibility with Time Off, accounting, or third-party addons.
