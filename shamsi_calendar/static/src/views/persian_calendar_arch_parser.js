/** @odoo-module **/

import { CalendarArchParser } from "@web/views/calendar/calendar_arch_parser";

export class PersianCalendarArchParser extends CalendarArchParser {
    parse(xmlDoc, models, modelName) {
        const archInfo = super.parse(xmlDoc, models, modelName);
        archInfo.scales = archInfo.scales.filter((scale) => scale !== "year");
        if (!archInfo.scales.length) {
            archInfo.scales = ["month"];
        }
        if (archInfo.scale === "year" || !archInfo.scales.includes(archInfo.scale)) {
            archInfo.scale = "month";
        }
        // The stock sidebar date picker is Gregorian; do not expose it in the
        // Jalali view until it is replaced by a Persian-aware counterpart.
        archInfo.showDatePicker = false;
        return archInfo;
    }
}
