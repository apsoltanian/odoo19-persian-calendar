# Copyright (C) Persian Calendar contributors
# License LGPL-3.0-or-later
"""Optional Jalali date parsing for Odoo's standard CSV import wizard."""
from __future__ import annotations

import datetime

from odoo import _, models
from odoo.addons.base_import.models.base_import import ImportValidationError

from ..lib.import_dates import (
    has_jalali_time,
    is_jalali_import_value,
    parse_jalali_import_value,
)


class BaseImport(models.TransientModel):
    _inherit = "base_import.import"

    def _try_match_date_time(self, preview_values, options):
        if options.get("jalali_dates") == "jalali":
            values = [value.strip() for value in preview_values if isinstance(value, str) and value.strip()]
            if values and all(is_jalali_import_value(value) for value in values):
                if any(has_jalali_time(value) for value in values):
                    return ["datetime"]
                return ["date", "datetime"]
        return super()._try_match_date_time(preview_values, options)

    def _parse_date_from_data(self, data, index, name, field_type, options):
        if options.get("jalali_dates") != "jalali":
            return super()._parse_date_from_data(data, index, name, field_type, options)

        for row_number, line in enumerate(data, start=1):
            value = line[index]
            if not value or isinstance(value, datetime.date):
                continue
            try:
                line[index] = parse_jalali_import_value(str(value).strip(), field_type)
            except (TypeError, ValueError) as error:
                raise ImportValidationError(
                    _(
                        "Column %(column)s contains an invalid Jalali value. Error in line %(line)d: %(error)s",
                        column=name,
                        line=row_number,
                        error=error,
                    ),
                    field=name,
                    field_type=field_type,
                ) from error
