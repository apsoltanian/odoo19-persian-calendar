import { expect, mockTimeZone, test } from "@odoo/hoot";
import {
    clickSave,
    contains,
    defineModels,
    fieldInput,
    fields,
    models,
    mountView,
    onRpc,
} from "@web/../tests/web_test_helpers";

class CalendarEvent extends models.Model {
    _name = "calendar.event";

    date = fields.Date();
    datetime = fields.Datetime();
}

defineModels([CalendarEvent]);
onRpc("has_group", () => true);

test("renders Gregorian date as Jalali", async () => {
    CalendarEvent._records = [{ id: 1, date: "2024-03-20" }];
    await mountView({
        type: "form",
        resModel: "calendar.event",
        resId: 1,
        arch: '<form><field name="date" widget="persian_date"/></form>',
    });

    expect(".o_persian_date_field input").toHaveValue("۱۴۰۳/۰۱/۰۱");
});

test("calendar stays open while navigating and selecting a day", async () => {
    CalendarEvent._records = [{ id: 1, date: "2024-03-20" }];
    onRpc("web_save", ({ args }) => {
        expect.step(args[1].date);
    });
    await mountView({
        type: "form",
        resModel: "calendar.event",
        resId: 1,
        arch: '<form><field name="date" widget="persian_date"/></form>',
    });

    await contains(".o_persian_date_field button").click();
    expect(".o_persian_date_picker").toHaveCount(1);

    await contains('.o_persian_date_picker button[aria-label="ماه بعد"]').click();
    expect(".o_persian_date_picker strong").toHaveText("اردیبهشت ۱۴۰۳");

    await contains(".o_persian_day:not(.o_outside_month)").click();
    expect(".o_persian_date_field input").toHaveValue("۱۴۰۳/۰۲/۰۱");
    expect(".o_persian_date_picker").toHaveCount(0);
    await clickSave();
    expect.verifySteps(["2024-04-20"]);
});

test("accepts Jalali input and saves the canonical Gregorian date", async () => {
    CalendarEvent._records = [{ id: 1, date: "2024-03-20" }];
    onRpc("web_save", ({ args }) => {
        expect.step(args[1].date);
    });
    await mountView({
        type: "form",
        resModel: "calendar.event",
        resId: 1,
        arch: '<form><field name="date" widget="persian_date"/></form>',
    });

    await fieldInput("date").edit("۱۴۰۳/۰۱/۰۲");
    await fieldInput("date").press("Enter");
    await clickSave();

    expect.verifySteps(["2024-03-21"]);
    expect(".o_persian_date_field input").toHaveValue("۱۴۰۳/۰۱/۰۲");
});

test("shows validation feedback for an invalid Jalali date", async () => {
    CalendarEvent._records = [{ id: 1, date: "2024-03-20" }];
    await mountView({
        type: "form",
        resModel: "calendar.event",
        resId: 1,
        arch: '<form><field name="date" widget="persian_date"/></form>',
    });

    await fieldInput("date").edit("۱۴۰۳/۱۳/۰۱");
    await fieldInput("date").press("Enter");

    expect(".o_persian_date_field [role=alert]").toHaveCount(1);
    expect(".o_persian_date_field input").toHaveValue("۱۴۰۳/۱۳/۰۱");
});

test("datetime input converts Jalali date and preserves the entered local time", async () => {
    mockTimeZone(0);
    CalendarEvent._records = [{ id: 1, datetime: "2024-03-20 09:30:00" }];
    onRpc("web_save", ({ args }) => {
        expect.step(args[1].datetime);
    });
    await mountView({
        type: "form",
        resModel: "calendar.event",
        resId: 1,
        arch: '<form><field name="datetime" widget="persian_date"/></form>',
    });

    expect(".o_persian_date_field input").toHaveValue("۱۴۰۳/۰۱/۰۱ ۰۹:۳۰");
    await fieldInput("datetime").edit("۱۴۰۳/۰۱/۰۲ ۱۰:۴۵");
    await fieldInput("datetime").press("Enter");
    await clickSave();

    expect.verifySteps(["2024-03-21 10:45:00"]);
});

test("selecting a Jalali day preserves the existing datetime clock", async () => {
    mockTimeZone(0);
    CalendarEvent._records = [{ id: 1, datetime: "2024-03-20 09:30:00" }];
    onRpc("web_save", ({ args }) => {
        expect.step(args[1].datetime);
    });
    await mountView({
        type: "form",
        resModel: "calendar.event",
        resId: 1,
        arch: '<form><field name="datetime" widget="persian_date"/></form>',
    });

    await contains(".o_persian_date_field button").click();
    await contains('.o_persian_date_picker button[aria-label="ماه بعد"]').click();
    await contains(".o_persian_day:not(.o_outside_month)").click();
    await clickSave();

    expect.verifySteps(["2024-04-20 09:30:00"]);
});

test("rejects a nonexistent local datetime during the daylight-saving transition", async () => {
    mockTimeZone("Europe/Berlin");
    CalendarEvent._records = [{ id: 1, datetime: "2024-03-30 01:30:00" }];
    onRpc("web_save", ({ args }) => {
        expect.step(args[1].datetime);
    });
    await mountView({
        type: "form",
        resModel: "calendar.event",
        resId: 1,
        arch: '<form><field name="datetime" widget="persian_date"/></form>',
    });

    expect(".o_persian_date_field input").toHaveValue("۱۴۰۳/۰۱/۱۱ ۰۲:۳۰");
    await fieldInput("datetime").edit("۱۴۰۳/۰۱/۱۲");
    await fieldInput("datetime").press("Enter");
    expect(".o_persian_date_field [role=alert]").toHaveCount(1);

    await fieldInput("datetime").edit("۱۴۰۳/۰۱/۱۲ ۰۳:۳۰");
    await fieldInput("datetime").press("Enter");
    expect(".o_persian_date_field [role=alert]").toHaveCount(0);
    await clickSave();

    expect.verifySteps(["2024-03-31 01:30:00"]);
});

test("datetime display follows a positive-offset timezone across midnight", async () => {
    mockTimeZone("Pacific/Kiritimati");
    CalendarEvent._records = [{ id: 1, datetime: "2024-03-20 12:30:00" }];
    await mountView({
        type: "form",
        resModel: "calendar.event",
        resId: 1,
        arch: '<form><field name="datetime" widget="persian_date"/></form>',
    });

    expect(".o_persian_date_field input").toHaveValue("۱۴۰۳/۰۱/۰۲ ۰۲:۳۰");
});

test("datetime display follows a negative-offset timezone across midnight", async () => {
    mockTimeZone("America/Adak");
    CalendarEvent._records = [{ id: 1, datetime: "2024-03-20 01:30:00" }];
    await mountView({
        type: "form",
        resModel: "calendar.event",
        resId: 1,
        arch: '<form><field name="datetime" widget="persian_date"/></form>',
    });

    expect(".o_persian_date_field input").toHaveValue("۱۴۰۲/۱۲/۲۹ ۱۶:۳۰");
});

test("enforces native minimum and maximum date options", async () => {
    CalendarEvent._records = [{ id: 1, date: "2024-03-20" }];
    onRpc("web_save", ({ args }) => {
        expect.step(args[1].date);
    });
    await mountView({
        type: "form",
        resModel: "calendar.event",
        resId: 1,
        arch: `<form><field name="date" widget="persian_date"
            options="{'min_date': '2024-03-20', 'max_date': '2024-03-22'}"/></form>`,
    });

    await contains(".o_persian_date_field button").click();
    expect('.o_persian_day[data-date="2024-03-19"]').toHaveAttribute("disabled");
    expect('.o_persian_day[data-date="2024-03-20"]').not.toHaveAttribute("disabled");

    await fieldInput("date").edit("۱۴۰۲/۱۲/۲۹");
    await fieldInput("date").press("Enter");
    expect(".o_persian_date_field [role=alert]").toHaveCount(1);

    await fieldInput("date").edit("۱۴۰۳/۰۱/۰۳");
    await fieldInput("date").press("Enter");
    await clickSave();
    expect.verifySteps(["2024-03-22"]);
});

test("supports hiding time while preserving the stored datetime clock", async () => {
    mockTimeZone(0);
    CalendarEvent._records = [{ id: 1, datetime: "2024-03-20 09:30:00" }];
    onRpc("web_save", ({ args }) => {
        expect.step(args[1].datetime);
    });
    await mountView({
        type: "form",
        resModel: "calendar.event",
        resId: 1,
        arch: `<form><field name="datetime" widget="persian_date"
            options="{'show_time': false}"/></form>`,
    });

    expect(".o_persian_date_field input").toHaveValue("۱۴۰۳/۰۱/۰۱");
    await fieldInput("datetime").edit("۱۴۰۳/۰۱/۰۲");
    await fieldInput("datetime").press("Enter");
    await clickSave();
    expect.verifySteps(["2024-03-21 09:30:00"]);
});

test("supports seconds and enforces the configured time interval", async () => {
    mockTimeZone(0);
    CalendarEvent._records = [{ id: 1, datetime: "2024-03-20 09:30:45" }];
    onRpc("web_save", ({ args }) => {
        expect.step(args[1].datetime);
    });
    await mountView({
        type: "form",
        resModel: "calendar.event",
        resId: 1,
        arch: `<form><field name="datetime" widget="persian_date"
            options="{'show_seconds': true, 'rounding': 15}"/></form>`,
    });

    expect(".o_persian_date_field input").toHaveValue("۱۴۰۳/۰۱/۰۱ ۰۹:۳۰:۴۵");
    await fieldInput("datetime").edit("۱۴۰۳/۰۱/۰۲ ۱۰:۱۷:۳۰");
    await fieldInput("datetime").press("Enter");
    expect(".o_persian_date_field [role=alert]").toHaveCount(0);
    await clickSave();
    expect.verifySteps(["2024-03-21 10:17:30"]);
});


test("accepts Latin and Arabic numerals with either supported date separator", async () => {
    CalendarEvent._records = [{ id: 1, date: "2024-03-20" }];
    onRpc("web_save", ({ args }) => {
        expect.step(args[1].date);
    });
    await mountView({
        type: "form",
        resModel: "calendar.event",
        resId: 1,
        arch: '<form><field name="date" widget="persian_date"/></form>',
    });

    await fieldInput("date").edit("1403-01-02");
    await fieldInput("date").press("Enter");
    await clickSave();
    expect.verifySteps(["2024-03-21"]);

    await fieldInput("date").edit("١٤٠٣/٠١/٠٣");
    await fieldInput("date").press("Enter");
    await clickSave();
    expect.verifySteps(["2024-03-22"]);
});


test("datetime input stores UTC while displaying the entered Europe/Berlin local time", async () => {
    mockTimeZone("Europe/Berlin");
    CalendarEvent._records = [{ id: 1, datetime: "2024-01-15 09:30:00" }];
    onRpc("web_save", ({ args }) => {
        expect.step(args[1].datetime);
    });
    await mountView({
        type: "form",
        resModel: "calendar.event",
        resId: 1,
        arch: '<form><field name="datetime" widget="persian_date"/></form>',
    });

    // The stored value is UTC; Berlin is UTC+1 on this date.
    expect(".o_persian_date_field input").toHaveValue("۱۴۰۲/۱۰/۲۵ ۱۰:۳۰");
    await fieldInput("datetime").edit("۱۴۰۲/۱۰/۲۶ ۱۱:۴۵");
    await fieldInput("datetime").press("Enter");
    expect(".o_persian_date_field input").toHaveValue("۱۴۰۲/۱۰/۲۶ ۱۱:۴۵");
    await clickSave();

    // Odoo RPC must receive UTC, not the wall-clock time typed by the user.
    expect.verifySteps(["2024-01-16 10:45:00"]);
});
