/** @odoo-module **/

import { CalendarModel } from "@web/views/calendar/calendar_model";
import { fromGregorian, toGregorian, monthLength } from "../core/jalali";

const { DateTime } = luxon;

export function getJalaliMonthRange(date, monthOverflow = true) {
    const current = fromGregorian(date.year, date.month, date.day);
    const firstGregorian = toGregorian(current.year, current.month, 1);
    const lastGregorian = toGregorian(current.year, current.month, monthLength(current.year, current.month));
    const zone = date.zoneName || "local";
    let start = DateTime.fromObject(firstGregorian, { zone }).startOf("day");
    let end = DateTime.fromObject(lastGregorian, { zone }).endOf("day");

    if (monthOverflow) {
        const daysBeforeSaturday = (start.weekday - 6 + 7) % 7;
        const daysAfterFriday = (5 - end.weekday + 7) % 7;
        start = start.minus({ days: daysBeforeSaturday }).startOf("day");
        end = end.plus({ days: daysAfterFriday }).endOf("day");
    }

    return { start, end };
}

export function withJalaliCalendarModel(BaseModel) {
    return class extends BaseModel {
        setup(params, services) {
            super.setup(...arguments);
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
            return getJalaliMonthRange(this.meta.date, this.meta.monthOverflow);
        }
    };
}

export class PersianCalendarModel extends withJalaliCalendarModel(CalendarModel) {}
