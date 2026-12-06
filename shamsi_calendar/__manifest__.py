{
    "name": "Persian Calendar",
    "summary": "Jalali calendar support for Odoo 19",
    "version": "19.0.1.0.0",
    "category": "Localization",
    "license": "LGPL-3",
    "author": "Persian Calendar Contributors",
    "website": "https://github.com/apsoltanian/odoo19-persian-calendar",
    "depends": ["base", "web", "calendar"],
    "data": [],
    "assets": {
        "web.assets_unit_tests": [
            "shamsi_calendar/static/tests/**/*",
        ],
        "web.assets_backend": [
            "shamsi_calendar/static/lib/jalaali.js",
            "shamsi_calendar/static/src/core/jalali.js",
            "shamsi_calendar/static/src/core/jalali_periods.js",
            "shamsi_calendar/static/src/search/**/*",
            "shamsi_calendar/static/src/views/**/*",
            "shamsi_calendar/static/src/fields/persian_date_field.js",
            "shamsi_calendar/static/src/fields/persian_date_field.xml",
            "shamsi_calendar/static/src/fields/persian_date_field.scss",
        ],
    },
    "installable": True,
    "application": False,
    "auto_install": False,
}
