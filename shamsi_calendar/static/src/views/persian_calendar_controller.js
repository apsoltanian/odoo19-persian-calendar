/** @odoo-module **/

import { CalendarController } from "@web/views/calendar/calendar_controller";
import {
    fromGregorian,
    toGregorian,
    monthLength,
    weekday,
    toPersianDigits,
} from "../core/jalali";

const { DateTime } = luxon;
const MONTHS = [
    "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];

function jalaliParts(date) {
    return fromGregorian(date.year, date.month, date.day);
}

export function withJalaliCalendarController(BaseController) {
    return class extends BaseController {
        get currentMonth() {
            const date = jalaliParts(this.date);
            return `${MONTHS[date.month - 1]} ${toPersianDigits(date.year)}`;
        }

        get currentYear() {
            return toPersianDigits(jalaliParts(this.date).year);
        }

        get today() {
            const now = DateTime.local();
            return toPersianDigits(jalaliParts(now).day);
        }

        get dayHeader() {
            const date = jalaliParts(this.date);
            return `${toPersianDigits(date.day)} ${MONTHS[date.month - 1]} ${toPersianDigits(date.year)}`;
        }

        get weekHeader() {
            const start = jalaliParts(this.model.rangeStart);
            const end = jalaliParts(this.model.rangeEnd);
            if (start.year === end.year && start.month === end.month) {
                return `${MONTHS[start.month - 1]} ${toPersianDigits(start.year)}، ${toPersianDigits(start.day)} تا ${toPersianDigits(end.day)}`;
            }
            const startLabel = `${MONTHS[start.month - 1]} ${toPersianDigits(start.year)}`;
            const endLabel = `${MONTHS[end.month - 1]} ${toPersianDigits(end.year)}`;
            return `${startLabel} تا ${endLabel}`;
        }

        get currentWeek() {
            const current = jalaliParts(this.date);
            const newYear = toGregorian(current.year, 1, 1);
            const firstDay = DateTime.fromObject(newYear, { zone: this.date.zoneName || "local" }).startOf("day");
            const elapsedDays = Math.floor(
                this.date.startOf("day").diff(firstDay, "days").days
            );
            const weekNumber = Math.floor((elapsedDays + weekday(current.year, 1, 1)) / 7) + 1;
            return toPersianDigits(Math.max(1, weekNumber));
        }

        async setDate(move) {
            if (this.model.scale !== "month" || !["next", "previous"].includes(move)) {
                return super.setDate(move);
            }

            const current = jalaliParts(this.model.date);
            const delta = move === "next" ? 1 : -1;
            let year = current.year;
            let month = current.month + delta;
            if (month < 1) {
                year--;
                month = 12;
            } else if (month > 12) {
                year++;
                month = 1;
            }

            const day = Math.min(current.day, monthLength(year, month));
            const gregorian = toGregorian(year, month, day);
            const date = this.model.date.set({
                year: gregorian.year,
                month: gregorian.month,
                day: gregorian.day,
            });
            await this.model.load({ date });
        }
    };
}

export class PersianCalendarController extends withJalaliCalendarController(CalendarController) {}
