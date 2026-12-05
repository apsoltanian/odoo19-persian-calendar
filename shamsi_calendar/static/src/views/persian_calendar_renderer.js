/** @odoo-module **/

import { CalendarRenderer } from "@web/views/calendar/calendar_renderer";
import { CalendarCommonRenderer } from "@web/views/calendar/calendar_common/calendar_common_renderer";
import { fromGregorian, toPersianDigits } from "../core/jalali";

const { DateTime } = luxon;

export class PersianCalendarCommonRenderer extends CalendarCommonRenderer {
    get options() {
        const options = super.options;
        const isMonth = this.props.model.scale === "month";
        options.weekNumbers = false;

        options.dayCellContent = ({ date }) => {
            const value = DateTime.fromJSDate(date, isMonth ? { zone: "UTC" } : {});
            const jalali = fromGregorian(value.year, value.month, value.day);
            return { html: toPersianDigits(jalali.day) };
        };

        if (isMonth) {
            options.visibleRange = {
                start: this.props.model.rangeStart.toISODate(),
                end: this.props.model.rangeEnd.plus({ days: 1 }).toISODate(),
            };
            options.firstDay = 6;
            options.weekNumbers = false;
        }

        return options;
    }

    headerTemplateProps(date) {
        const isMonth = this.props.model.scale === "month";
        const value = DateTime.fromJSDate(date, isMonth ? { zone: "UTC" } : {})
            .plus({ hour: 1 })
            .setLocale(luxon.Settings.defaultLocale);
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
