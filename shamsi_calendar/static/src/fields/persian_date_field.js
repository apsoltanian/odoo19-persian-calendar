/** @odoo-module **/

import { Component, useState } from "@odoo/owl";
import { _t } from "@web/core/l10n/translation";
import { deserializeDate, deserializeDateTime } from "@web/core/l10n/dates";
import { registry } from "@web/core/registry";
import { standardFieldProps } from "@web/views/fields/standard_field_props";
import { dateTimeField } from "@web/views/fields/datetime/datetime_field";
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

function gregorianDateTime(iso, current, isDatetime, time = "", options = {}) {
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
        if (!options.showTime) {
            throw new RangeError("Time entry is disabled");
        }
        time = toLatinDigits(time);
        const pattern = options.showSeconds
            ? /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/
            : /^(\d{1,2}):(\d{2})$/;
        const match = time.match(pattern);
        if (!match) {
            throw new RangeError("Invalid time");
        }
        const hour = Number(match[1]);
        const minute = Number(match[2]);
        const second = Number(match[3] || 0);
        if (hour > 23 || minute > 59 || second > 59) {
            throw new RangeError("Invalid time");
        }
        const rounding = Number(options.rounding || 0);
        if (rounding > 0 && minute % rounding !== 0) {
            throw new RangeError("Time does not match the configured interval");
        }
        const adjusted = next.set({ hour, minute, second, millisecond: 0 });
        if (!adjusted.isValid || adjusted.hour !== hour || adjusted.minute !== minute ||
            adjusted.second !== second) {
            throw new RangeError("The entered local time does not exist");
        }
        next = adjusted;
    }
    return next;
}

export class PersianDateField extends Component {
    static template = "shamsi_calendar.PersianDateField";
    static props = {
        ...standardFieldProps,
        maxDate: { type: String, optional: true },
        minDate: { type: String, optional: true },
        placeholder: { type: [String, Object], optional: true },
        required: { type: Boolean, optional: true },
        rounding: { type: Number, optional: true },
        warnFuture: { type: Boolean, optional: true },
        showSeconds: { type: Boolean, optional: true },
        showTime: { type: Boolean, optional: true },
        numeric: { type: Boolean, optional: true },
    };
    static defaultProps = {
        showSeconds: false,
        showTime: true,
        rounding: 5,
    };

    setup() {
        console.log("[PersianDateField] setup:start", this.props.name, this.props.record.fields?.[this.props.name], this.props.rounding, this.props.showTime, this.props.showSeconds);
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
        console.log("[PersianDateField] setup:done", value?.toISO?.(), this.state.draft);
    }

    get value() {
        return this.props.record.data[this.props.name] || false;
    }

    get isDatetime() {
        return this.props.record.fields?.[this.props.name]?.type === "datetime";
    }

    get showTime() {
        return this.isDatetime && this.props.showTime !== false;
    }

    formatValue(value) {
        const jalali = fromGregorian(value.year, value.month, value.day);
        const date = formatJalali(jalali.year, jalali.month, jalali.day);
        if (!this.showTime) {
            return date;
        }
        const timeFormat = this.props.showSeconds ? "HH:mm:ss" : "HH:mm";
        return `${date} ${toPersianDigits(value.toFormat(timeFormat))}`;
    }

    get displayValue() {
        return this.value?.isValid ? this.formatValue(this.value) : "";
    }

    get placeholderText() {
        console.log("[PersianDateField] placeholder", this.props.placeholder, DateTime);
        if (this.props.placeholder instanceof DateTime) {
            return this.formatValue(this.props.placeholder);
        }
        return this.props.placeholder || (this.showTime ? "۱۴۰۳/۰۱/۰۱ ۰۰:۰۰" : "۱۴۰۳/۰۱/۰۱");
    }

    get minLimit() {
        if (!this.props.minDate) return null;
        return this.props.minDate === "today"
            ? DateTime.local().startOf("day")
            : this.isDatetime
                ? deserializeDateTime(this.props.minDate)
                : deserializeDate(this.props.minDate);
    }

    get maxLimit() {
        if (!this.props.maxDate) return null;
        return this.props.maxDate === "today"
            ? DateTime.local().endOf("day")
            : this.isDatetime
                ? deserializeDateTime(this.props.maxDate)
                : deserializeDate(this.props.maxDate);
    }

    validateRange(value) {
        const min = this.minLimit;
        const max = this.maxLimit;
        if (min && value < min) {
            throw new RangeError("Date is before the minimum");
        }
        if (max && value > max) {
            throw new RangeError("Date is after the maximum");
        }
    }

    get futureWarning() {
        console.log("[PersianDateField] futureWarning", this.props.warnFuture, this.value);
        return Boolean(
            this.props.warnFuture &&
            this.value?.isValid &&
            this.value > DateTime.local()
        );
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
        const zone = this.value?.zoneName || DateTime.local().zoneName;
        const min = this.minLimit;
        const max = this.maxLimit;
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
            const candidate = DateTime.fromObject(g, { zone });
            const beforeMin = min && (this.isDatetime
                ? candidate.endOf("day") < min
                : candidate.startOf("day") < min.startOf("day"));
            const afterMax = max && (this.isDatetime
                ? candidate.startOf("day") > max
                : candidate.startOf("day") > max.startOf("day"));
            result.push({
                key: isoDate(g.year, g.month, g.day),
                label: j ? toPersianDigits(j.day) : "",
                inMonth: j?.year === this.state.year && j?.month === this.state.month,
                selected: Boolean(j && selected && j.year === selected.year && j.month === selected.month && j.day === selected.day),
                disabled: !j || Boolean(beforeMin || afterMax),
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
            if (this.props.required) {
                this.state.error = _t("A date is required.");
                return;
            }
            await this.props.record.update({ [this.props.name]: false });
            this.state.error = "";
            this.state.open = false;
            return;
        }
        try {
            const parts = draft.split(/\s+/);
            if (parts.length > (this.showTime ? 2 : 1)) {
                throw new RangeError("Unexpected date/time input");
            }
            const [datePart, timePart = ""] = parts;
            const iso = parseJalali(datePart);
            const next = gregorianDateTime(iso, this.value, this.isDatetime, timePart, {
                showTime: this.showTime,
                showSeconds: this.props.showSeconds,
                rounding: this.props.rounding,
            });
            this.validateRange(next);
            await this.props.record.update({ [this.props.name]: next });
            this.state.error = "";
            this.state.open = false;
        } catch (error) {
            this.state.error = error.message === "The selected date does not contain the current local time"
                ? _t("This date cannot preserve the current local time. Enter a different time.")
                : _t("Enter a valid Jalali date and time within the allowed range.");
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
            next = gregorianDateTime(day.iso, this.value, this.isDatetime, "", {
                showTime: this.showTime,
                showSeconds: this.props.showSeconds,
                rounding: this.props.rounding,
            });
            this.validateRange(next);
        } catch (error) {
            this.state.error = error.message === "The selected date does not contain the current local time"
                ? _t("This date cannot preserve the current local time. Enter a different time.")
                : _t("Choose a date within the allowed range.");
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

const supportedOptionNames = new Set([
    "min_date",
    "max_date",
    "warn_future",
    "rounding",
    "show_time",
    "show_seconds",
]);

export const persianDateField = {
    ...dateTimeField,
    component: PersianDateField,
    displayName: _t("Persian Date"),
    supportedTypes: ["date", "datetime"],
    supportedOptions: dateTimeField.supportedOptions.filter((option) =>
        supportedOptionNames.has(option.name)
    ),
    extractProps: (fieldInfo, dynamicInfo) => {
        const props = dateTimeField.extractProps(fieldInfo, dynamicInfo);
        delete props.startDateField;
        delete props.endDateField;
        delete props.alwaysRange;
        delete props.minPrecision;
        delete props.maxPrecision;
        if (fieldInfo.placeholder instanceof DateTime) {
            props.placeholder = fieldInfo.placeholder;
        }
        return props;
    },
    fieldDependencies: () => [],
};

registry.category("fields").add("persian_date", persianDateField);
