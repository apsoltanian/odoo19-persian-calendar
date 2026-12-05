{
    "name": "Persian Calendar",
    "summary": "Jalali calendar support for Odoo 19",
    "version": "19.0.1.0.0",
    "category": "Localization",
    "license": "LGPL-3",
    "author": "Persian Calendar Contributors",
    "website": "https://github.com/apsoltanian/odoo19-persian-calendar",
    "depends": ["base", "web"],
    "data": [],
    "assets": {
        "web.assets_backend": [
            "persian_calendar/static/src/core/jalali.js",
        ],
    },
    "installable": True,
    "application": False,
    "auto_install": False,
}
