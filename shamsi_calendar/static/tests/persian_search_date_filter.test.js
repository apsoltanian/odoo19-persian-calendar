/** @odoo-module **/

import "../src/search/jalali_date_filter";
import { expect, test } from "@odoo/hoot";
import { queryAllTexts } from "@odoo/hoot-dom";
import { mockDate } from "@odoo/hoot-mock";
import {
    getFacetTexts,
    mountWithSearch,
    toggleMenuItem,
    toggleMenuItemOption,
    toggleSearchBarMenu,
} from "@web/../tests/web_test_helpers";
import { SearchBar } from "@web/search/search_bar/search_bar";
import { defineSearchBarModels } from "@web/../tests/search/search_bar_menu/models";

defineSearchBarModels();

test("search date filters show Jalali periods and query Jalali month boundaries", async () => {
    mockDate("2024-03-20T01:00:00");

    const searchBar = await mountWithSearch(SearchBar, {
        resModel: "foo",
        searchViewId: false,
        searchMenuTypes: ["filter"],
        searchViewArch: `
            <search>
                <filter string="Date" name="date_field" date="date_field" default_period="month-2"/>
            </search>
        `,
        context: { search_default_date_field: true },
    });

    await toggleSearchBarMenu();
    await toggleMenuItem("Date");
    expect(queryAllTexts`.o-dropdown--menu .o_item_option`).toEqual([
        "فروردین", "اسفند", "بهمن",
        "زمستان", "پاییز", "تابستان", "بهار",
        "۱۴۰۳", "۱۴۰۲", "۱۴۰۱",
    ]);
    expect(searchBar.env.searchModel.domain).toEqual([
        "&",
        ["date_field", ">=", "2024-01-21"],
        ["date_field", "<=", "2024-02-19"],
    ]);
    expect(getFacetTexts()).toEqual(["Date: بهمن ۱۴۰۲"]);

    await toggleMenuItemOption("Date", "بهمن");
    await toggleMenuItemOption("Date", "اسفند");
    expect(searchBar.env.searchModel.domain).toEqual([
        "&",
        ["date_field", ">=", "2024-02-20"],
        ["date_field", "<=", "2024-03-19"],
    ]);
    expect(getFacetTexts()).toEqual(["Date: اسفند ۱۴۰۲"]);
});
