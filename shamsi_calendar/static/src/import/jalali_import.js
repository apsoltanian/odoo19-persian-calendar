/** @odoo-module **/

import { _t } from "@web/core/l10n/translation";
import { patch } from "@web/core/utils/patch";
import { BaseImportModel } from "@base_import/import_model";

patch(BaseImportModel.prototype, {
    _getCSVFormattingOptions() {
        const options = super._getCSVFormattingOptions(...arguments);
        options.jalali_dates = {
            label: _t("Date system:"),
            type: "select",
            value: "gregorian",
            options: [
                { value: "gregorian", label: _t("Gregorian") },
                { value: "jalali", label: _t("Persian (Jalali)") },
            ],
        };
        return options;
    },
});
