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
        return archInfo;
    }
}
