/** @odoo-module **/

import { Component, useState } from "@odoo/owl";
import { _t } from "@web/core/l10n/translation";
import { registry } from "@web/core/registry";
import { standardFieldProps } from "@web/views/fields/standard_field_props";
import {
    formatJalali,
    fromGregorian,
    parseJalali,
    toGregorian,
    toLatinDigits,
    toPersianDigits,
    weekday,
} from "../core/jalali";

const { DateTime } = luxon;
const MONTHS = [
    "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];
const WEEKDAYS = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

function isoDate(year, month, day) {
    return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function gregorianDateTime(iso, current, isDatetime, time = "") {
    const [year, month, day] = iso.split("-").map(Number);
    let next = isDatetime && current?.isValid
        ? current.set({ year, month, day })
        : DateTime.fromISO(iso, { zone: current?.zoneName || "local" }).startOf("day");
    if (!next.isValid) {
        throw new RangeError("Invalid date or datetime");
    }
    if (isDatetime && current?.isValid && !time &&
        (next.hour !== current.hour || next.minute !== current.minute ||
            next.second !== current.second || next.millisecond !== current.millisecond)) {
        throw new RangeError("The selected date does not contain the current local time");
    }
    if (isDatetime && time) {
        time = toLatinDigits(time);
        const match = time.match(/^(\d{1,2}):(\d{2})$/);
        if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) {
            throw new RangeError("Invalid time");
        }
        const hour = Number(match[1]);
        const minute = Number(match[2]);
        const adjusted = next.set({ hour, minute, second: 0, millisecond: 0 });
        // Luxon normalizes wall times inside a DST gap. Reject such nonexistent
        // local times instead of silently changing the time the user entered.
        if (!adjusted.isValid || adjusted.hour !== hour || adjusted.minute !== minute) {
            throw new RangeError("The entered local time does not exist");
        }
        next = adjusted;
    }
    return next;
}

export class PersianDateField extends Component {
    static template = "shamsi_calendar.PersianDateField";
    static props = { ...standardFieldProps };

    setup() {
        const value = this.value;
        const now = DateTime.local();
        const initial = value?.isValid
            ? fromGregorian(value.year, value.month, value.day)
            : fromGregorian(now.year, now.month, now.day);
        this.state = useState({
            open: false,
            year: initial.year,
            month: initial.month,
            draft: value?.isValid ? this.formatValue(value) : "",
            error: "",
        });
    }

    get value() {
        return this.props.record.data[this.props.name] || false;
    }

    get isDatetime() {
        return this.props.record.fields?.[this.props.name]?.type === "datetime";
    }

    formatValue(value) {
        const jalali = fromGregorian(value.year, value.month, value.day);
        const date = formatJalali(jalali.year, jalali.month, jalali.day);
        return this.isDatetime ? `${date} ${toPersianDigits(value.toFormat("HH:mm"))}` : date;
    }

    get displayValue() {
        return this.value?.isValid ? this.formatValue(this.value) : "";
    }

    get monthName() {
        return MONTHS[this.state.month - 1];
    }

    get yearLabel() {
        return toPersianDigits(this.state.year);
    }

    get weekdays() {
        return WEEKDAYS;
    }

    get days() {
        const first = toGregorian(this.state.year, this.state.month, 1);
        const offset = weekday(this.state.year, this.state.month, 1);
        const start = new Date(Date.UTC(first.year, first.month - 1, first.day - offset));
        const selected = this.value?.isValid
            ? fromGregorian(this.value.year, this.value.month, this.value.day)
            : null;
        const result = [];
        for (let index = 0; index < 42; index++) {
            const current = new Date(start.getTime() + index * 86400000);
            const g = {
                year: current.getUTCFullYear(),
                month: current.getUTCMonth() + 1,
                day: current.getUTCDate(),
            };
            let j;
            try {
                j = fromGregorian(g.year, g.month, g.day);
            } catch {
                j = null;
            }
            result.push({
                key: isoDate(g.year, g.month, g.day),
                label: j ? toPersianDigits(j.day) : "",
                inMonth: j?.year === this.state.year && j?.month === this.state.month,
                selected: Boolean(j && selected && j.year === selected.year && j.month === selected.month && j.day === selected.day),
                disabled: !j,
                iso: isoDate(g.year, g.month, g.day),
            });
        }
        return result;
    }

    onInput(ev) {
        this.state.draft = ev.target.value;
        this.state.error = "";
    }

    async applyDraft() {
        if (this.props.readonly) return;
        const draft = this.state.draft.trim();
        if (!draft) {
            await this.props.record.update({ [this.props.name]: false });
            this.state.error = "";
            this.state.open = false;
            return;
        }
        try {
            const parts = draft.split(/\s+/);
            if (parts.length > (this.isDatetime ? 2 : 1)) {
                throw new RangeError("Unexpected date/time input");
            }
            const [datePart, timePart = ""] = parts;
            const iso = parseJalali(datePart);
            const next = gregorianDateTime(iso, this.value, this.isDatetime, timePart);
            await this.props.record.update({ [this.props.name]: next });
            this.state.error = "";
            this.state.open = false;
        } catch (error) {
            this.state.error = error.message === "The selected date does not contain the current local time"
                ? _t("This date cannot preserve the current local time. Enter a different time.")
                : _t("Enter a valid Jalali date, for example ۱۴۰۳/۰۱/۰۱.");
        }
    }

    onKeydown(ev) {
        if (ev.key === "Enter") {
            ev.preventDefault();
            this.applyDraft();
        } else if (ev.key === "Escape") {
            this.state.open = false;
        }
    }

    changeMonth(delta) {
        let year = this.state.year;
        let month = this.state.month + delta;
        if (month < 1) {
            month = 12;
            year--;
        } else if (month > 12) {
            month = 1;
            year++;
        }
        try {
            toGregorian(year, month, 1);
            this.state.year = year;
            this.state.month = month;
        } catch {
            // Keep the current month when the calendar engine's supported range is reached.
        }
    }

    async selectDay(day) {
        if (day.disabled || this.props.readonly) return;
        let next;
        try {
            next = gregorianDateTime(day.iso, this.value, this.isDatetime);
        } catch (error) {
            this.state.error = error.message === "The selected date does not contain the current local time"
                ? _t("This date cannot preserve the current local time. Enter a different time.")
                : _t("Enter a valid Jalali date and time.");
            return;
        }
        await this.props.record.update({ [this.props.name]: next });
        this.state.draft = this.formatValue(next);
        this.state.open = false;
        this.state.error = "";
    }

    togglePicker() {
        if (this.props.readonly) return;
        this.state.open = !this.state.open;
        if (this.state.open) {
            const value = this.value || DateTime.local();
            const j = fromGregorian(value.year, value.month, value.day);
            this.state.year = j.year;
            this.state.month = j.month;
            this.state.draft = this.formatValue(value);
        }
    }
}

export const persianDateField = {
    component: PersianDateField,
    displayName: _t("Persian Date"),
    supportedTypes: ["date", "datetime"],
};

registry.category("fields").add("persian_date", persianDateField);
