# Copyright (C) Persian Calendar contributors
# License LGPL-3.0-or-later
"""Static packaging checks that do not require a running Odoo server."""
import ast
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
ADDON = ROOT / "persian_calendar"


class TestAddonStructure(unittest.TestCase):
    def test_manifest_is_valid_and_assets_exist(self):
        manifest = ast.literal_eval((ADDON / "__manifest__.py").read_text(encoding="utf-8"))
        self.assertEqual(manifest["version"], "19.0.1.0.0")
        self.assertIn("web", manifest["depends"])
        assets = manifest["assets"]["web.assets_backend"]
        self.assertIn("persian_calendar/static/src/fields/persian_date_field.js", assets)
        self.assertIn("persian_calendar/static/src/fields/persian_date_field.xml", assets)
        self.assertIn("persian_calendar/static/src/fields/persian_date_field.scss", assets)
        for asset in assets:
            self.assertTrue((ROOT / asset).is_file(), asset)

    def test_legacy_addon_is_a_thin_dependency_bridge(self):
        legacy = ROOT / "shamsi_calendar"
        manifest = ast.literal_eval((legacy / "__manifest__.py").read_text(encoding="utf-8"))
        self.assertEqual(manifest["depends"], ["persian_calendar"])
        self.assertEqual(manifest["data"], [])
        self.assertNotIn("assets", manifest)
        self.assertEqual(
            {item.name for item in legacy.iterdir() if item.is_file()},
            {"__init__.py", "__manifest__.py"},
        )

    def test_qweb_template_is_well_formed(self):
        ET.parse(ADDON / "static/src/fields/persian_date_field.xml")

    def test_field_is_registered_for_date_and_datetime(self):
        source = (ADDON / "static/src/fields/persian_date_field.js").read_text(encoding="utf-8")
        self.assertIn('registry.category("fields").add("persian_date"', source)
        self.assertIn('supportedTypes: ["date", "datetime"]', source)
        self.assertIn("record.update", source)


if __name__ == "__main__":
    unittest.main()
