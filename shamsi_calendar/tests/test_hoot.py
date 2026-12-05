# Copyright (C) Persian Calendar contributors
# License LGPL-3.0-or-later

# This module is also discovered by the standalone unittest job, which does not
# install Odoo. Define the browser case only inside an Odoo runtime.
try:
    import odoo
except ModuleNotFoundError:
    odoo = None

if odoo is not None:
    import odoo.tests
    from odoo.addons.web.tests.test_js import HOOTCommon

    def hoot_error_checker(message):
        if "[HOOT]" in message:
            lowered = message.lower()
            return "failed" in lowered or "error" in lowered
        return True

    @odoo.tests.tagged("post_install", "-at_install")
    class TestPersianCalendarHOOT(HOOTCommon):
        @odoo.tests.no_retry
        def test_persian_date_field(self):
            # Run only this addon's HOOT suite, not the full web-client test bundle.
            self._test_params = [("+", "@shamsi_calendar")]
            self.hoot_filters = self.get_hoot_filters()
            try:
                self.browser_js(
                    f"/web/tests?headless&loglevel=4&preset=desktop&timeout=15000{self.hoot_filters}",
                    "",
                    "",
                    login="admin",
                    timeout=300,
                    success_signal="[HOOT] Test suite succeeded",
                    error_checker=hoot_error_checker,
                )
            except AssertionError:
                from pathlib import Path

                chrome_logs = sorted(
                    Path("/tmp/odoo_tests/shamsi_calendar_test/chrome_logs").glob("chrome_log_*.txt")
                )
                if chrome_logs:
                    print(chrome_logs[-1].read_text(encoding="utf-8", errors="replace")[-20000:])
                raise
