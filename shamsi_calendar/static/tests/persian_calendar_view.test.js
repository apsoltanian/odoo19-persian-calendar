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
import { changeScale } from "@web/../tests/views/calendar/calendar_test_helpers";

class CalendarEvent extends models.Model {
    _name = "calendar.event";
    name = fields.Char();
    start = fields.Date();
}

class DiscussChannel extends models.Model {
    _name = "discuss.channel";
}

class DiscussChannelMember extends models.Model {
    _name = "discuss.channel.member";
}

class MailGuest extends models.Model {
    _name = "mail.guest";

    // Match Odoo 19's mail.guest model API. Calendar/mail services call this
    // model method even when the test has no guest session.
    _get_guest_from_context() {
        return false;
    }
}

class MailMessage extends models.Model {
    _name = "mail.message";
}

class MailNotification extends models.Model {
    _name = "mail.notification";
}

class ResPartner extends models.Model {
    _name = "res.partner";
    name = fields.Char();
    email = fields.Char();
    partner_share = fields.Boolean();
    image_128 = fields.Char();

    _records = [{ id: 1, name: "Administrator", email: "admin@example.com" }];
}

class ResUsers extends models.Model {
    _name = "res.users";
    name = fields.Char();
    partner_id = fields.Many2one({ relation: "res.partner" });
    share = fields.Boolean();
    active = fields.Boolean();

    _records = [{ id: 1, name: "Administrator", partner_id: 1, active: true }];

    // Odoo 19 web session information asks the current user whether it is public.
    // Calendar tests run as an internal administrator, never as the public user.
    _is_public() {
        return false;
    }

    // Odoo 19's mail store initialization calls this method for the current
    // user even in calendar-only tests. Keep the mock response minimal: these
    // tests do not exercise Discuss counters or unread-channel state.
    _init_messaging(ids, store) {
        store.add({
            inbox: { counter: 0, counter_bus_id: 0, id: "inbox", model: "mail.box" },
            starred: { counter: 0, counter_bus_id: 0, id: "starred", model: "mail.box" },
            initChannelsUnreadCounter: 0,
        });
    }
}

defineModels([
    CalendarEvent,
    DiscussChannel,
    DiscussChannelMember,
    MailGuest,
    MailMessage,
    MailNotification,
    ResPartner,
    ResUsers,
]);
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

test("week scale starts on Saturday and uses Jalali week headers", async () => {
    CalendarEvent._records = [];
    await mountView({
        type: "calendar",
        resModel: "calendar.event",
        context: { initial_date: "2024-03-20 00:00:00" },
        arch: calendarArch,
    });
    await changeScale("week");
    expect(".o_calendar_container h5").toHaveText("اسفند ۱۴۰۲ تا فروردین ۱۴۰۳\nWeek ۱");
    expect('.fc-col-header-cell[data-date="2024-03-16"]').toHaveCount(1);
    expect('.fc-col-header-cell[data-date="2024-03-22"]').toHaveCount(1);
});

test("day scale uses a Jalali date header", async () => {
    CalendarEvent._records = [];
    await mountView({
        type: "calendar",
        resModel: "calendar.event",
        context: { initial_date: "2024-03-20 00:00:00" },
        arch: calendarArch,
    });
    await changeScale("day");
    expect(".o_calendar_container h5").toHaveText("۱ فروردین ۱۴۰۳");
});
