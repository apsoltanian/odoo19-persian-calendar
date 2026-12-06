/** @odoo-module **/

import { AttendeeCalendarRenderer } from "@calendar/views/attendee_calendar/attendee_calendar_renderer";
import { AttendeeCalendarCommonRenderer } from "@calendar/views/attendee_calendar/common/attendee_calendar_common_renderer";
import { withJalaliCalendarCommonRenderer } from "./persian_calendar_renderer";

const PersianAttendeeCalendarCommonRenderer =
    withJalaliCalendarCommonRenderer(AttendeeCalendarCommonRenderer);

export class PersianAttendeeCalendarRenderer extends AttendeeCalendarRenderer {
    static components = {
        ...AttendeeCalendarRenderer.components,
        day: PersianAttendeeCalendarCommonRenderer,
        week: PersianAttendeeCalendarCommonRenderer,
        month: PersianAttendeeCalendarCommonRenderer,
    };
}
