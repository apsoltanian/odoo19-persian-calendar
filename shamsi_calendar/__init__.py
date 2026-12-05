# Copyright (C) Persian Calendar contributors
# License LGPL-3.0-or-later

# The calendar conversion library and its standalone tests are intentionally
# usable without an Odoo runtime. Load addon models only when Odoo is present.
try:
    import odoo  # noqa: F401
except ModuleNotFoundError:
    pass
else:
    from . import models
