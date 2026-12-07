/** @odoo-module **/

import { AttendeeCalendarController } from "@calendar/views/attendee_calendar/attendee_calendar_controller";
import { withJalaliCalendarController } from "./persian_calendar_controller";

export class PersianAttendeeCalendarController extends withJalaliCalendarController(AttendeeCalendarController) {}
