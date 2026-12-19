# Technical addon rename and compatibility plan

## Decision

- Product name: **Persian Calendar**.
- Canonical Odoo technical addon: `persian_calendar`.
- Legacy technical addon: `shamsi_calendar`, retained as a compatibility bridge during the transition.

Odoo identifies installed modules by their technical names. Renaming a directory alone does not migrate the corresponding `ir_module_module` record or references held by other addons. Removing the old addon immediately could leave existing databases unable to upgrade cleanly and could break third-party modules that declare a dependency on `shamsi_calendar`.

## Current repository layout

- `persian_calendar/` contains the implementation, manifest, models, assets, and tests.
- `shamsi_calendar/` contains only a manifest and package initializer. Its manifest depends on `persian_calendar`; it does not duplicate models, assets, or business logic.
- The legacy bridge is not auto-installed on fresh databases.

## Existing database upgrade

For an existing database where `shamsi_calendar` is installed:

1. Take a consistent backup of the database and its filestore.
2. Deploy both addon directories from the same tested release.
3. Refresh the Apps list.
4. Upgrade the existing `shamsi_calendar` module. Its new dependency causes Odoo to install `persian_calendar` before updating the compatibility bridge.
5. Verify that both module records are in the installed state and that the Persian Calendar assets load.
6. Keep the compatibility bridge installed while any installed addon may depend on `shamsi_calendar`.

Do not uninstall `shamsi_calendar` as part of this transition. Do not delete or rewrite user date values, module records, external identifiers, or unrelated database records.

A typical command-line upgrade is:

```bash
odoo-bin -d YOUR_DATABASE -u shamsi_calendar --stop-after-init
```

Use the deployment's normal Odoo configuration, addons path, and backup/restore procedure. The command above is a template, not an instruction to run against a production database without a verified backup and maintenance window.

## Fresh database installation

Install `persian_calendar` directly. The compatibility bridge is not required and is not auto-installed.

## Rollback

If the upgrade fails, stop and restore the matching database and filestore backup together with the prior addon code. Do not attempt to roll back by deleting module rows or manually changing `ir_module_module`.

## Removal of the compatibility bridge

The bridge must remain until all supported upgrade paths and dependent-addon scenarios are covered by automated tests and a future migration strategy. Removing it is a separate, explicitly versioned migration; it is not part of this rename.

## Validation still required

- Clean install of `persian_calendar`.
- Clean install through the `shamsi_calendar` compatibility dependency.
- Upgrade a disposable database that was installed with the previous `shamsi_calendar` implementation.
- Verify both module states and preserve representative user/business data through upgrade.
- Verify uninstall behavior on a disposable database without affecting unrelated modules.
- Verify external addons depending on `shamsi_calendar` continue to resolve their dependency.

Until these checks pass, the bridge is a compatibility design with partial CI validation, not a claim of production-safe migration.
