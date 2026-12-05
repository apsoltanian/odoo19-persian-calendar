/** @odoo-module **/

import { CalendarRenderer } from "@web/views/calendar/calendar_renderer";
import { CalendarCommonRenderer } from "@web/views/calendar/calendar_common/calendar_common_renderer";
import { fromGregorian, toPersianDigits } from "../core/jalali";
import { getJalaliMonthRange } from "./persian_calendar_model";

const { DateTime } = luxon;

export class PersianCalendarCommonRenderer extends CalendarCommonRenderer {
    get options() {
        const options = super.options;
        const isMonth = this.props.model.scale === "month";
        options.weekNumbers = false;

        options.dayCellContent = ({ date }) => {
            const value = DateTime.fromJSDate(date);
            const jalali = fromGregorian(value.year, value.month, value.day);
            return { html: toPersianDigits(jalali.day) };
        };

        if (isMonth) {
            options.fixedWeekCount = false;
            options.visibleRange = () => {
                const date = this.props.model.date || DateTime.local().startOf("day");
                const range = getJalaliMonthRange(date, this.props.model.monthOverflow);
                return {
                    start: range.start.toISODate(),
                    end: range.end.plus({ days: 1 }).toISODate(),
                };
            };
            options.firstDay = 6;
        }

        return options;
    }

    headerTemplateProps(date) {
        const value = DateTime.fromJSDate(date).setLocale(luxon.Settings.defaultLocale);
        return {
            weekdayShort: value.toFormat("ccc"),
            weekdayLong: value.toFormat("cccc"),
            day: toPersianDigits(value.day),
            scale: this.props.model.scale,
        };
    }
}

export class PersianCalendarRenderer extends CalendarRenderer {
    static components = {
        ...CalendarRenderer.components,
        day: PersianCalendarCommonRenderer,
        week: PersianCalendarCommonRenderer,
        month: PersianCalendarCommonRenderer,
    };
}
