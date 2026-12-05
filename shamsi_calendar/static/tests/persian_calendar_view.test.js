import { expect, test } from "@odoo/hoot";
import {
    contains,
    defineModels,
    fields,
    models,
    mountView,
    onRpc,
    preloadBundle,
} from "@web/../tests/web_test_helpers";

class CalendarEvent extends models.Model {
    _name = "calendar.event";

    name = fields.Char();
    start = fields.Date();
}

defineModels([CalendarEvent]);
preloadBundle("web.fullcalendar_lib");
onRpc("has_group", () => true);

const calendarArch = `
    <calendar date_start="start" mode="month" scales="day,week,month">
        <field name="name"/>
        <field name="start"/>
    </calendar>
`;

test("default calendar view renders Jalali month grid and Persian day numbers", async () => {
    CalendarEvent._records = [{ id: 1, name: "Nowruz", start: "2024-03-20" }];
    await mountView({
        type: "calendar",
        resModel: "calendar.event",
        context: { initial_date: "2024-03-20 00:00:00" },
        arch: calendarArch,
    });

    expect(".o_calendar_container h5").toHaveText("فروردین ۱۴۰۳");
    expect(".fc-daygrid-day").toHaveCount(35);
    expect('.fc-daygrid-day[data-date="2024-03-16"]').toHaveCount(1);
    expect('.fc-daygrid-day[data-date="2024-03-20"] .fc-daygrid-day-number').toHaveText("۱");
    expect('.fc-daygrid-day[data-date="2024-03-20"] .fc-event').toHaveCount(1);
});

test("calendar month navigation advances by Jalali months", async () => {
    CalendarEvent._records = [{ id: 1, name: "Nowruz", start: "2024-03-20" }];
    await mountView({
        type: "calendar",
        resModel: "calendar.event",
        context: { initial_date: "2024-03-20 00:00:00" },
        arch: calendarArch,
    });

    await contains(".o_calendar_button_next").click();
    expect(".o_calendar_container h5").toHaveText("اردیبهشت ۱۴۰۳");
    expect(".fc-daygrid-day").toHaveCount(35);
    expect('.fc-daygrid-day[data-date="2024-04-20"] .fc-daygrid-day-number').toHaveText("۱");
});
