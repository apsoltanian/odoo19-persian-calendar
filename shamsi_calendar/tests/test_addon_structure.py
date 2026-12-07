# Copyright (C) Persian Calendar contributors
# License LGPL-3.0-or-later
"""Static packaging checks that do not require a running Odoo server."""
import ast
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
ADDON = ROOT / "shamsi_calendar"


class TestAddonStructure(unittest.TestCase):
    def test_manifest_is_valid_and_assets_exist(self):
        manifest = ast.literal_eval((ADDON / "__manifest__.py").read_text(encoding="utf-8"))
        self.assertEqual(manifest["version"], "19.0.1.0.0")
        self.assertIn("web", manifest["depends"])
        self.assertIn("calendar", manifest["depends"])
        assets = manifest["assets"]["web.assets_backend"]
        self.assertIn("shamsi_calendar/static/src/fields/persian_date_field.js", assets)
        self.assertIn("shamsi_calendar/static/src/fields/persian_date_field.xml", assets)
        self.assertIn("shamsi_calendar/static/src/fields/persian_date_field.scss", assets)
        for asset in assets:
            if any(wildcard in asset for wildcard in "*?["):
                matches = [path for path in ROOT.glob(asset) if path.is_file()]
                self.assertTrue(matches, asset)
            else:
                self.assertTrue((ROOT / asset).is_file(), asset)

    def test_qweb_template_is_well_formed(self):
        ET.parse(ADDON / "static/src/fields/persian_date_field.xml")

    def test_field_is_registered_for_date_and_datetime(self):
        source = (ADDON / "static/src/fields/persian_date_field.js").read_text(encoding="utf-8")
        self.assertIn('registry.category("fields").add("persian_date"', source)
        self.assertIn('supportedTypes: ["date", "datetime"]', source)
        self.assertIn("record.update", source)
        self.assertIn('adjusted.hour !== hour || adjusted.minute !== minute', source)
        self.assertIn('parts.length > (this.showTime ? 2 : 1)', source)
        self.assertIn('supportedOptionNames', source)
        self.assertIn('"min_date"', source)
        self.assertIn('"max_date"', source)
        self.assertIn('this.validateRange(next)', source)
        self.assertIn('options.rounding', source)
        self.assertIn('this.props.showSeconds', source)
        self.assertNotIn('useId', source)
        self.assertIn('nextPickerId', source)

    def test_calendar_keeps_focus_when_using_picker_controls(self):
        template = (ADDON / "static/src/fields/persian_date_field.xml").read_text(encoding="utf-8")
        self.assertIn('t-on-mousedown.prevent="() => {}"', template)
        self.assertIn('role="dialog"', template)
        self.assertIn('role="grid"', template)
        self.assertIn('role="row"', template)
        self.assertIn('role="gridcell"', template)
        self.assertIn('t-att-tabindex="day.tabIndex"', template)
        self.assertIn('t-att-aria-label="day.accessibleLabel"', template)

    def test_meetings_calendar_uses_jalali_attendee_components(self):
        view = (ADDON / "static/src/views/persian_attendee_calendar_view.js").read_text(encoding="utf-8")
        model = (ADDON / "static/src/views/persian_attendee_calendar_model.js").read_text(encoding="utf-8")
        controller = (ADDON / "static/src/views/persian_attendee_calendar_controller.js").read_text(encoding="utf-8")
        renderer = (ADDON / "static/src/views/persian_attendee_calendar_renderer.js").read_text(encoding="utf-8")
        year_renderer = (ADDON / "static/src/views/persian_calendar_renderer.js").read_text(encoding="utf-8")
        model_source = (ADDON / "static/src/views/persian_calendar_model.js").read_text(encoding="utf-8")
        self.assertIn('add("attendee_calendar"', view)
        self.assertIn("PersianCalendarArchParser", view)
        self.assertIn("PersianAttendeeCalendarModel", view)
        self.assertIn("PersianAttendeeCalendarController", view)
        self.assertIn("PersianAttendeeCalendarRenderer", view)
        self.assertIn("AttendeeCalendarModel", model)
        self.assertIn("AttendeeCalendarController", controller)
        self.assertIn("AttendeeCalendarRenderer", renderer)
        self.assertIn("AttendeeCalendarYearRenderer", renderer)
        self.assertIn("PersianAttendeeCalendarYearRenderer", renderer)
        self.assertIn("PersianCalendarYearRenderer", year_renderer)
        calendar_controller = (ADDON / "static/src/views/persian_calendar_controller.js").read_text(encoding="utf-8")
        self.assertIn('this.model.scale === "year"', calendar_controller)
        self.assertIn('this.meta.scale === "year"', model_source)


if __name__ == "__main__":
    unittest.main()
