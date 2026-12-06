/** @odoo-module **/

import { CalendarRenderer } from "@web/views/calendar/calendar_renderer";
import { CalendarCommonRenderer } from "@web/views/calendar/calendar_common/calendar_common_renderer";
import { CalendarYearRenderer } from "@web/views/calendar/calendar_year/calendar_year_renderer";
import { useCalendarPopover } from "@web/views/calendar/hooks/calendar_popover_hook";
import { useFullCalendar } from "@web/views/calendar/hooks/full_calendar_hook";
import { useEffect, useRef } from "@odoo/owl";
import { fromGregorian, toGregorian, toPersianDigits } from "../core/jalali";
import { getJalaliMonthRange } from "./persian_calendar_model";

const { DateTime } = luxon;
const MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];

export function withJalaliCalendarCommonRenderer(BaseRenderer) {
    return class extends BaseRenderer {
        get options() {
            const options = super.options;
            const isMonth = this.props.model.scale === "month";
            options.weekNumbers = false;
            options.dayCellContent = ({ date }) => {
                const zone = this.props.model.date?.zoneName || luxon.Settings.defaultZone.name;
                const value = DateTime.fromJSDate(date, { zone });
                const jalali = fromGregorian(value.year, value.month, value.day);
                return { html: toPersianDigits(jalali.day) };
            };
            if (isMonth) {
                const date = this.props.model.date || DateTime.local().startOf("day");
                const range = getJalaliMonthRange(date, this.props.model.monthOverflow);
                const dayCount = Math.round(range.end.startOf("day").diff(range.start.startOf("day"), "days").days) + 1;
                options.initialView = "persianMonth";
                options.initialDate = range.start.toISO();
                options.fixedWeekCount = false;
                options.firstDay = 6;
                options.views = { ...options.views, persianMonth: { type: "dayGrid", duration: { days: dayCount }, fixedWeekCount: false } };
            }
            return options;
        }
        headerTemplateProps(date) {
            const zone = this.props.model.date?.zoneName || luxon.Settings.defaultZone.name;
            const value = DateTime.fromJSDate(date, { zone }).setLocale(luxon.Settings.defaultLocale);
            return { weekdayShort: value.toFormat("ccc"), weekdayLong: value.toFormat("cccc"), day: toPersianDigits(value.day), scale: this.props.model.scale };
        }
    };
}

export function withJalaliCalendarYearRenderer(BaseYearRenderer) {
    return class extends BaseYearRenderer {
        setup() {
            this.months = MONTHS;
            this.fcs = {};
            for (const month of this.months) {
                this.fcs[month] = useFullCalendar(`fullCalendar-${month}`, this.getOptionsForMonth(month));
            }
            this.popover = useCalendarPopover(this.constructor.components.Popover);
            this.rootRef = useRef("root");
            useEffect(() => this.updateSize());
        }
        get options() {
            const options = super.options;
            const zone = this.props.model.date?.zoneName || luxon.Settings.defaultZone.name;
            options.firstDay = 6;
            options.fixedWeekCount = false;
            options.showNonCurrentDates = false;
            options.dayCellContent = ({ date }) => {
                const value = DateTime.fromJSDate(date, { zone });
                const jalali = fromGregorian(value.year, value.month, value.day);
                return { html: toPersianDigits(jalali.day) };
            };
            return options;
        }
        getDateWithMonth(month) {
            const current = fromGregorian(this.props.model.date.year, this.props.model.date.month, this.props.model.date.day);
            const monthNumber = this.months.indexOf(month) + 1;
            const gregorian = toGregorian(current.year, monthNumber, 1);
            return DateTime.fromObject(gregorian, { zone: this.props.model.date.zoneName || "local" }).toISO();
        }
        getOptionsForMonth(month) {
            const date = DateTime.fromISO(this.getDateWithMonth(month), { zone: this.props.model.date.zoneName || "local" });
            const range = getJalaliMonthRange(date, true);
            const dayCount = Math.round(range.end.startOf("day").diff(range.start.startOf("day"), "days").days) + 1;
            return {
                ...this.options,
                initialDate: range.start.toISO(),
                initialView: "jalaliYearMonth",
                views: {
                    ...this.options.views,
                    jalaliYearMonth: { type: "dayGrid", duration: { days: dayCount }, fixedWeekCount: false },
                },
                viewDidMount: ({ el }) => {
                    const title = el.querySelector(".fc-toolbar-title");
                    if (title) {
                        const current = fromGregorian(
                            this.props.model.date.year,
                            this.props.model.date.month,
                            this.props.model.date.day
                        );
                        title.textContent = `${month} ${toPersianDigits(current.year)}`;
                    }
                },
            };
        }
    };
}

export class PersianCalendarCommonRenderer extends withJalaliCalendarCommonRenderer(CalendarCommonRenderer) {}
export class PersianCalendarYearRenderer extends withJalaliCalendarYearRenderer(CalendarYearRenderer) {}

export class PersianCalendarRenderer extends CalendarRenderer {
    static components = {
        ...CalendarRenderer.components,
        day: PersianCalendarCommonRenderer,
        week: PersianCalendarCommonRenderer,
        month: PersianCalendarCommonRenderer,
        year: PersianCalendarYearRenderer,
    };
}
