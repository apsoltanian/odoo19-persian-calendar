/** @odoo-module **/

import { expect, test } from "@odoo/hoot";
import { Domain } from "@web/core/domain";
import { SearchModel } from "@web/search/search_model";
import { fromGregorian } from "../src/core/jalali";
import {
    getJalaliPeriodOptions,
    getJalaliPeriodRanges,
} from "../src/core/jalali_periods";
import "../src/search/jalali_date_filter";

const { DateTime } = luxon;
const referenceMoment = DateTime.fromISO("2024-03-20", { zone: "UTC" });
const optionsParams = {
    startYear: -1,
    endYear: 0,
    startMonth: -2,
    endMonth: 0,
    customOptions: [],
};

function makeSearchModel() {
    const searchItem = {
        id: 42,
        type: "dateFilter",
        description: "Order Date",
        fieldName: "date_order",
        fieldType: "date",
        domain: new Domain([]),
        defaultGeneratorIds: ["month"],
        optionsParams: { ...optionsParams },
    };
    const model = Object.create(SearchModel.prototype);
    model.referenceMoment = referenceMoment;
    model.searchItems = { 42: searchItem };
    model.query = [];
    model._notify = () => {};
    model._getSelectedGeneratorIds = (searchItemId) =>
        model.query
            .filter((item) => item.searchItemId === searchItemId)
            .map((item) => item.generatorId);
    return { model, searchItem };
}

test("search date filter options use Jalali months and years", () => {
    const options = getJalaliPeriodOptions(referenceMoment, optionsParams);
    expect(options.slice(0, 3).map((option) => option.description)).toEqual([
        "فروردین",
        "اسفند",
        "بهمن",
    ]);
    expect(options.find((option) => option.id === "year").description).toBe("۱۴۰۳");
    expect(options.find((option) => option.id === "year-1").description).toBe("۱۴۰۲");
});

test("selecting a Jalali month creates its Gregorian date domain", () => {
    const { model, searchItem } = makeSearchModel();
    const enriched = model._enrichItem(searchItem);
    expect(enriched.options[0].description).toBe("فروردین");

    model.toggleDateFilter(42, "month-1");
    expect(model.query.map((item) => item.generatorId).sort()).toEqual([
        "month-1",
        "year-1",
    ]);

    const domain = model._getDateFilterDomain(searchItem, ["year-1", "month-1"]);
    const serialized = JSON.stringify(domain.toList());
    expect(serialized.includes("2024-02-20")).toBe(true);
    expect(serialized.includes("2024-03-19")).toBe(true);
});

test("Jalali quarter and custom search periods preserve their domains", () => {
    const quarterRanges = getJalaliPeriodRanges(referenceMoment, optionsParams, [
        "year",
        "first_quarter",
    ]);
    expect(quarterRanges.ranges).toHaveLength(1);
    expect(quarterRanges.ranges[0].start).toEqual({ year: 1403, month: 1, day: 1 });
    expect(quarterRanges.ranges[0].end).toEqual({ year: 1403, month: 3, day: 31 });

    const customDomain = [["date_order", ">=", "2024-03-13"]];
    const customParams = {
        ...optionsParams,
        customOptions: [{ id: "custom_0", description: "هفت روز اخیر", domain: customDomain }],
    };
    const customRanges = getJalaliPeriodRanges(referenceMoment, customParams, ["custom_0"]);
    expect(customRanges.customDomain).toEqual(customDomain);
    expect(fromGregorian(2024, 3, 20)).toEqual({ year: 1403, month: 1, day: 1 });
});
