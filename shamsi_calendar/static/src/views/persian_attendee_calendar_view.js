/** @odoo-module **/

import { registry } from "@web/core/registry";
import { attendeeCalendarView } from "@calendar/views/attendee_calendar/attendee_calendar_view";
import { PersianCalendarArchParser } from "./persian_calendar_arch_parser";
import { PersianAttendeeCalendarController } from "./persian_attendee_calendar_controller";
import { PersianAttendeeCalendarModel } from "./persian_attendee_calendar_model";
import { PersianAttendeeCalendarRenderer } from "./persian_attendee_calendar_renderer";

registry.category("views").add("attendee_calendar", {
    ...attendeeCalendarView,
    ArchParser: PersianCalendarArchParser,
    Controller: PersianAttendeeCalendarController,
    Model: PersianAttendeeCalendarModel,
    Renderer: PersianAttendeeCalendarRenderer,
}, { force: true });
