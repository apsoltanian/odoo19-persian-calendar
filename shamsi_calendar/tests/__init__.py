from . import test_jalali
from . import test_import_dates

# The standalone Python test job runs without Odoo installed. Import Odoo's
# browser test case only when the addon is loaded by an Odoo test runner.
try:
    import odoo  # noqa: F401
except ModuleNotFoundError:
    pass
else:
    from . import test_hoot
