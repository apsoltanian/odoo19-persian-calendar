import { expect, mockTimeZone, test } from "@odoo/hoot";
import { contains } from "@odoo/hoot-dom";
import {
    clickSave,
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
