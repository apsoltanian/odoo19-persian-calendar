/** @odoo-module **/

import { CalendarArchParser } from "@web/views/calendar/calendar_arch_parser";

export class PersianCalendarArchParser extends CalendarArchParser {
    parse(xmlDoc, models, modelName) {
        const archInfo = super.parse(xmlDoc, models, modelName);
        // Keep the native date picker hidden: it is Gregorian. The main
        // calendar, including its year scale, is rendered Jalali instead.
        archInfo.showDatePicker = false;
        return archInfo;
    }
}
