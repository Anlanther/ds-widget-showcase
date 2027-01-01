import { Component, input, output } from "@angular/core";
import {
    DateService,
    type Weekday,
    type WeekdayLabel,
} from "@date-service/date-service";
import {
    DsCalendarDay,
    DsDatepickerMode,
    DsDateRange,
} from "../../datepicker.types";
import {
    formatLongDate,
    isDateDisabled,
    isDateInPreviewRange,
    isDateSelected,
    resolveDateNavigationTarget,
} from "../../utils/datepicker.utils";

@Component({
    selector: "ds-datepicker-calendar",
    templateUrl: "./datepicker-calendar.html",
    styleUrl: "./datepicker-calendar.scss",
})
export class DsDatepickerCalendar {
    readonly weeks = input.required<readonly (readonly DsCalendarDay[])[]>();
    readonly weekdays = input.required<readonly WeekdayLabel[]>();
    readonly mode = input.required<DsDatepickerMode>();
    readonly singleValue = input.required<string | null>();
    readonly rangeValue = input.required<DsDateRange>();
    readonly previewRange = input<DsDateRange | null>(null);
    readonly rovingIso = input.required<string>();
    readonly minIso = input<string | null>(null);
    readonly maxIso = input<string | null>(null);
    readonly weekStartsOn = input.required<Weekday>();
    readonly locale = input<string | undefined>(undefined);

    readonly daySelected = output<DsCalendarDay>();
    readonly dayFocused = output<string>();
    readonly dayHovered = output<string>();
    readonly dayNavigated = output<string>();

    protected dayTabIndex(iso: string): number {
        return iso === this.rovingIso() ? 0 : -1;
    }

    protected dayDataFocus(iso: string): string | null {
        return iso === this.rovingIso() ? "" : null;
    }

    protected isDayDisabled(iso: string): boolean {
        return isDateDisabled(iso, this.minIso(), this.maxIso());
    }

    protected isDaySelected(iso: string): boolean {
        return isDateSelected(
            this.mode(),
            this.singleValue(),
            this.rangeValue(),
            iso,
        );
    }

    protected isDayInRange(iso: string): boolean {
        return isDateInPreviewRange(this.previewRange(), iso);
    }

    protected isToday(iso: string): boolean {
        return iso === DateService.todayISO();
    }

    protected longDate(iso: string): string {
        return formatLongDate(iso, this.locale());
    }

    protected onDayClick(day: DsCalendarDay): void {
        this.daySelected.emit(day);
    }

    protected onDayFocus(iso: string): void {
        this.dayFocused.emit(iso);
    }

    protected onDayHover(iso: string): void {
        this.dayHovered.emit(iso);
    }

    protected onDayKeydown(event: KeyboardEvent, iso: string): void {
        const target = resolveDateNavigationTarget(
            event,
            iso,
            this.weekStartsOn(),
        );
        if (!target) {
            return;
        }
        event.preventDefault();
        if (this.isDayDisabled(target)) {
            return;
        }
        this.dayNavigated.emit(target);
    }
}
