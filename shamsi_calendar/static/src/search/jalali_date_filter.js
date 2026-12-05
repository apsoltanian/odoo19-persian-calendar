/** @odoo-module **/

import { Domain } from "@web/core/domain";
import { serializeDate, serializeDateTime } from "@web/core/l10n/dates";
import { patch } from "@web/core/utils/patch";
import { SearchModel } from "@web/search/search_model";
import { toGregorian } from "../core/jalali";
import {
    getJalaliPeriodOptions,
    getJalaliPeriodRanges,
    isJalaliYearSelected,
} from "../core/jalali_periods";

const { DateTime } = luxon;

function makeDateFilterDomain(referenceMoment, dateFilter, generatorIds) {
    const result = getJalaliPeriodRanges(
        referenceMoment,
        dateFilter.optionsParams,
        generatorIds
    );
    if (result.customDomain) {
        return {
            description: result.description,
            domain: Domain.and([new Domain(result.customDomain), dateFilter.domain]),
        };
    }

    const ranges = result.ranges.map(({ start, end, description }) => {
        const gregorianStart = toGregorian(start.year, start.month, start.day);
        const gregorianEnd = toGregorian(end.year, end.month, end.day);
        const leftDate = DateTime.fromObject(gregorianStart, {
            zone: referenceMoment.zoneName,
        }).startOf("day");
        const rightDate = DateTime.fromObject(gregorianEnd, {
            zone: referenceMoment.zoneName,
        }).endOf("day");
        const serialize = dateFilter.fieldType === "date" ? serializeDate : serializeDateTime;
        const domain = new Domain([
            "&",
            [dateFilter.fieldName, ">=", serialize(leftDate)],
            [dateFilter.fieldName, "<=", serialize(rightDate)],
        ]);
        return { domain, description };
    });

    const domain = Domain.combine(ranges.map((range) => range.domain), "OR");
    return {
        description: ranges.map((range) => range.description).join("/"),
        domain: Domain.and([domain, dateFilter.domain]),
    };
}

patch(SearchModel.prototype, {
    _enrichItem(searchItem) {
        const enriched = super._enrichItem(...arguments);
        if (!enriched || searchItem.type !== "dateFilter") {
            return enriched;
        }
        const selectedIds = this.query
            .filter((queryElement) => queryElement.searchItemId === searchItem.id)
            .map((queryElement) => queryElement.generatorId);
        enriched.options = getJalaliPeriodOptions(
            this.referenceMoment,
            searchItem.optionsParams
        ).map((option) => ({
            description: option.description,
            id: option.id,
            groupNumber: option.groupNumber,
            isActive: selectedIds.includes(option.id),
        }));
        return enriched;
    },

    toggleDateFilter(searchItemId, generatorId) {
        const searchItem = this.searchItems[searchItemId];
        if (searchItem.type !== "dateFilter") {
            return;
        }
        const generatorIds = generatorId ? [generatorId] : searchItem.defaultGeneratorIds;
        for (const selectedGeneratorId of generatorIds) {
            const index = this.query.findIndex(
                (queryElement) =>
                    queryElement.searchItemId === searchItemId &&
                    "generatorId" in queryElement &&
                    queryElement.generatorId === selectedGeneratorId
            );
            if (index >= 0) {
                this.query.splice(index, 1);
                if (!isJalaliYearSelected(this._getSelectedGeneratorIds(searchItemId))) {
                    this.query = this.query.filter(
                        (queryElement) => queryElement.searchItemId !== searchItemId
                    );
                }
            } else {
                if (selectedGeneratorId.startsWith("custom")) {
                    this.query = this.query.filter(
                        (queryElement) => searchItemId !== queryElement.searchItemId
                    );
                    this.query.push({ searchItemId, generatorId: selectedGeneratorId });
                    continue;
                }
                this.query = this.query.filter(
                    (queryElement) =>
                        queryElement.searchItemId !== searchItemId ||
                        !queryElement.generatorId.startsWith("custom")
                );
                this.query.push({ searchItemId, generatorId: selectedGeneratorId });
                if (!isJalaliYearSelected(this._getSelectedGeneratorIds(searchItemId))) {
                    const { defaultYearId } = getJalaliPeriodOptions(
                        this.referenceMoment,
                        searchItem.optionsParams
                    ).find((option) => option.id === selectedGeneratorId);
                    this.query.push({ searchItemId, generatorId: defaultYearId });
                }
            }
        }
        this._notify();
    },

    _getDateFilterDomain(dateFilter, generatorIds, key = "domain") {
        return makeDateFilterDomain(this.referenceMoment, dateFilter, generatorIds)[key];
    },
});
