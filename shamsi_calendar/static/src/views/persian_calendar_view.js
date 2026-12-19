/** @odoo-module **/

import { registry } from "@web/core/registry";
import { calendarView } from "@web/views/calendar/calendar_view";
import { PersianCalendarArchParser } from "./persian_calendar_arch_parser";
import { PersianCalendarController } from "./persian_calendar_controller";
import { PersianCalendarModel } from "./persian_calendar_model";
import { PersianCalendarRenderer } from "./persian_calendar_renderer";

const persianCalendarView = {
    ...calendarView,
    type: "calendar",
    ArchParser: PersianCalendarArchParser,
    Controller: PersianCalendarController,
    Model: PersianCalendarModel,
    Renderer: PersianCalendarRenderer,
};

// Keep an explicit Gregorian view available for diagnostics and compatibility.
registry.category("views").add("calendar_gregorian", {
    ...calendarView,
    type: "calendar_gregorian",
});

// All standard calendar views now use Jalali month navigation and labels.
// Views with their own js_class (for example attendee_calendar) retain their
// specialized implementations.
registry.category("views").add("calendar", persianCalendarView, { force: true });
