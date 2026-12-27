import { Component, computed, input, output } from "@angular/core";
import type { Weekday, WeekdayLabel } from "@date-service/date-service";
import { DsButton, DsIconButton } from "@design-system/ui";
import { DsDatepickerCalendar } from "../datepicker-calendar/datepicker-calendar";
import {
    DsCalendarDay,
    DsDatepickerMode,
    DsDateRange,
} from "../../datepicker.types";

@Component({
    selector: "ds-datepicker-panel",
    imports: [DsButton, DsDatepickerCalendar, DsIconButton],
    templateUrl: "./datepicker-panel.html",
    styleUrl: "./datepicker-panel.scss",
})
export class DsDatepickerPanel {
    readonly panelId = input.required<string>();
    readonly dialogLabel = input.required<string>();
    readonly monthLabel = input.required<string>();
    readonly previousYearLabel = input.required<string>();
    readonly previousMonthLabel = input.required<string>();
    readonly nextMonthLabel = input.required<string>();
    readonly nextYearLabel = input.required<string>();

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

    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly clearable = input<boolean>(false);
    readonly hasSelection = input<boolean>(false);
    readonly todayLabel = input.required<string>();
    readonly clearLabel = input.required<string>();
    readonly doneLabel = input.required<string>();

    readonly navigate = output<number>();
    readonly daySelected = output<DsCalendarDay>();
    readonly dayFocused = output<string>();
    readonly dayHovered = output<string>();
    readonly dayNavigated = output<string>();
    readonly todaySelected = output<void>();
    readonly clearRequested = output<void>();
    readonly doneRequested = output<void>();

    protected readonly actionsDisabled = computed(
        () => this.disabled() || this.readonly(),
    );
    protected readonly showClear = computed(
        () => this.clearable() && this.hasSelection(),
    );

    protected move(months: number): void {
        this.navigate.emit(months);
    }

    protected onDaySelected(day: DsCalendarDay): void {
        this.daySelected.emit(day);
    }

    protected onDayFocused(iso: string): void {
        this.dayFocused.emit(iso);
    }

    protected onDayHovered(iso: string): void {
        this.dayHovered.emit(iso);
    }

    protected onDayNavigated(iso: string): void {
        this.dayNavigated.emit(iso);
    }

    protected selectToday(): void {
        this.todaySelected.emit();
    }

    protected clear(): void {
        this.clearRequested.emit();
    }

    protected done(): void {
        this.doneRequested.emit();
    }
}
