/** @odoo-module **/

import { AttendeeCalendarModel } from "@calendar/views/attendee_calendar/attendee_calendar_model";
import { withJalaliCalendarModel } from "./persian_calendar_model";

export class PersianAttendeeCalendarModel extends withJalaliCalendarModel(AttendeeCalendarModel) {}
