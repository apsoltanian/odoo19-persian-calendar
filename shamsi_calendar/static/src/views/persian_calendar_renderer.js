/** @odoo-module **/

import { CalendarRenderer } from "@web/views/calendar/calendar_renderer";
import { CalendarCommonRenderer } from "@web/views/calendar/calendar_common/calendar_common_renderer";
import { fromGregorian, toPersianDigits } from "../core/jalali";
import { getJalaliMonthRange } from "./persian_calendar_model";

const { DateTime } = luxon;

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
                const dayCount = Math.round(
                    range.end.startOf("day").diff(range.start.startOf("day"), "days").days
                ) + 1;
                options.initialView = "persianMonth";
                options.initialDate = range.start.toISO();
                options.fixedWeekCount = false;
                options.firstDay = 6;
                options.views = {
                    ...options.views,
                    persianMonth: {
                        type: "dayGrid",
                        duration: { days: dayCount },
                        fixedWeekCount: false,
                    },
                };
            }

            return options;
        }

        headerTemplateProps(date) {
            const zone = this.props.model.date?.zoneName || luxon.Settings.defaultZone.name;
            const value = DateTime.fromJSDate(date, { zone }).setLocale(luxon.Settings.defaultLocale);
            return {
                weekdayShort: value.toFormat("ccc"),
                weekdayLong: value.toFormat("cccc"),
                day: toPersianDigits(value.day),
                scale: this.props.model.scale,
            };
        }
    };
}

export class PersianCalendarCommonRenderer extends withJalaliCalendarCommonRenderer(CalendarCommonRenderer) {}

export class PersianCalendarRenderer extends CalendarRenderer {
    static components = {
        ...CalendarRenderer.components,
        day: PersianCalendarCommonRenderer,
        week: PersianCalendarCommonRenderer,
        month: PersianCalendarCommonRenderer,
    };
}
