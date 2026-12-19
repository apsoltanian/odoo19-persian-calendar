/** @odoo-module **/

import { AttendeeCalendarRenderer } from "@calendar/views/attendee_calendar/attendee_calendar_renderer";
import { AttendeeCalendarCommonRenderer } from "@calendar/views/attendee_calendar/common/attendee_calendar_common_renderer";
import { AttendeeCalendarYearRenderer } from "@calendar/views/attendee_calendar/year/attendee_calendar_year_renderer";
import { withJalaliCalendarCommonRenderer, withJalaliCalendarYearRenderer } from "./persian_calendar_renderer";

const PersianAttendeeCalendarCommonRenderer =
    withJalaliCalendarCommonRenderer(AttendeeCalendarCommonRenderer);
const PersianAttendeeCalendarYearRenderer =
    withJalaliCalendarYearRenderer(AttendeeCalendarYearRenderer);

export class PersianAttendeeCalendarRenderer extends AttendeeCalendarRenderer {
    static components = {
        ...AttendeeCalendarRenderer.components,
        day: PersianAttendeeCalendarCommonRenderer,
        week: PersianAttendeeCalendarCommonRenderer,
        month: PersianAttendeeCalendarCommonRenderer,
        year: PersianAttendeeCalendarYearRenderer,
    };
}
