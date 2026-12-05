/** @odoo-module **/

import { CalendarModel } from "@web/views/calendar/calendar_model";
import { fromGregorian, toGregorian, monthLength } from "../core/jalali";

const { DateTime } = luxon;

export class PersianCalendarModel extends CalendarModel {
    setup(params, services) {
        super.setup(params, services);
        this.meta.firstDayOfWeek = 6;
    }

    get firstDayOfWeek() {
        // FullCalendar uses 0=Sunday ... 6=Saturday.
        return 6;
    }

    computeRange() {
        if (this.meta.scale !== "month") {
            return super.computeRange();
        }

        const current = fromGregorian(
            this.meta.date.year,
            this.meta.date.month,
            this.meta.date.day
        );
        const firstGregorian = toGregorian(current.year, current.month, 1);
        const lastGregorian = toGregorian(
            current.year,
            current.month,
            monthLength(current.year, current.month)
        );
        const zone = this.meta.date.zoneName || "local";
        let start = DateTime.fromObject(firstGregorian, { zone }).startOf("day");
        let end = DateTime.fromObject(lastGregorian, { zone }).endOf("day");

        if (this.meta.monthOverflow) {
            const daysBeforeSaturday = (start.weekday - 6 + 7) % 7;
            const daysAfterFriday = (5 - end.weekday + 7) % 7;
            start = start.minus({ days: daysBeforeSaturday }).startOf("day");
            end = end.plus({ days: daysAfterFriday }).endOf("day");
        }

        return { start, end };
    }
}
