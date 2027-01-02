import {
    Component,
    DestroyRef,
    computed,
    inject,
    input,
    linkedSignal,
    output,
    resource,
    signal,
} from "@angular/core";
import { FormField, form, required, validate } from "@angular/forms/signals";
import type { FieldState } from "@angular/forms/signals";
import { DateService } from "@date-service/date-service";
import {
    CoreDemoService,
    type ChartReportChannel,
    type ChartReportFormat,
    type ChartReportFrequency,
    type ChartReportRecord,
    type ChartReportRequest,
    type ChartReportScope,
} from "@core-demo-service/core-demo-service";
import {
    DsCheckbox,
    DsInput,
    DsRadioGroup,
    DsSelect,
    DsSlider,
    type DsSelectOption,
    type DsSelectValue,
    type DsSliderValue,
} from "@design-system/forms";
import { DsStack } from "@design-system/layout";
import {
    DsBanner,
    DsBannerAction,
    DsButton,
    DsDefinitionItem,
    DsDefinitionList,
    DsSpinner,
} from "@design-system/ui";
import { DsDatepicker, DsTimepicker } from "@design-system/pickers";
import type { DsDatepickerValue } from "@design-system/pickers";
import {
    WkStepContent,
    WkStepDefinition,
    WkStepperDialog,
    WkStepperFlow,
} from "@widget-kit/wizard";
import { firstValueFrom, take } from "rxjs";
import {
    CHART_REPORT_CHAT_CHANNEL_OPTIONS,
    CHART_REPORT_DELIMITER_OPTIONS,
    CHART_REPORT_FORMAT_OPTIONS,
    CHART_REPORT_FREQUENCY_OPTIONS,
    CHART_REPORT_GAUGE_TARGET_DEFAULT,
    CHART_REPORT_ORIENTATION_OPTIONS,
    CHART_REPORT_RESOLUTION_OPTIONS,
    CHART_REPORT_SESSION_OPTIONS,
    CHART_REPORT_SIDE_OPTIONS,
    CHART_REPORT_STATUS_OPTIONS,
    CHART_REPORT_WEEKDAY_OPTIONS,
    chartReportFormatLabel,
    chartReportFrequencyLabel,
    chartReportModeFamily,
} from "../../constants/chart-demo-report.constants";
import {
    CHART_DEMO_ACTIVITY_SESSIONS,
    CHART_DEMO_MODE_LABELS,
    CHART_DEMO_ORDER_SIDE_ORDER,
    CHART_DEMO_ORDER_STATUS_ORDER,
} from "../../constants/chart-demo.constants";
import type { ChartDemoMode } from "../../models/chart-demo.model";
import { chartDemoContextLabel } from "../../utils/chart-demo-context.utils";
import { chartDemoErrorMessage } from "../../utils/chart-demo-error.utils";

interface ReportFormModel {
    readonly name: string;
    readonly format: string;
    readonly orientation: string;
    readonly resolution: string;
    readonly delimiter: string;
    readonly includeDataTable: boolean;
    readonly minVolume: string;
    readonly webhookUrl: string;
    readonly chatChannel: string;
    readonly frequency: string;
    readonly startDate: string | null;
    readonly time: string | null;
    readonly endDate: string | null;
    readonly dayOfMonth: string;
    readonly confirmRecurring: boolean;
}

interface DateRangeValue {
    readonly from?: string;
    readonly to?: string;
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const WEBHOOK_PATTERN = /^https?:\/\/\S+$/;
const RECURRING_FREQUENCIES: readonly string[] = ["daily", "weekly", "monthly"];

@Component({
    selector: "app-chart-demo-schedule-report-dialog",
    imports: [
        FormField,
        DsCheckbox,
        DsInput,
        DsRadioGroup,
        DsSelect,
        DsSlider,
        DsStack,
        DsBanner,
        DsBannerAction,
        DsButton,
        DsDefinitionItem,
        DsDefinitionList,
        DsSpinner,
        DsDatepicker,
        DsTimepicker,
        WkStepperDialog,
        WkStepContent,
    ],
    templateUrl: "./chart-demo-schedule-report-dialog.html",
})
export class ChartDemoScheduleReportDialog {
    readonly mode = input.required<ChartDemoMode>();
    readonly context = input<Readonly<Record<string, string>> | undefined>(
        undefined,
    );
    readonly quoteSymbols = input<readonly string[]>([]);
    readonly saved = output<ChartReportRecord>();
    readonly closed = output<void>();

    private readonly service = inject(CoreDemoService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly destroyed = signal(false);
    protected readonly saving = signal(false);
    protected readonly saveError = signal<string | null>(null);
    protected readonly simulateFailure = signal(false);

    protected readonly formatOptions = CHART_REPORT_FORMAT_OPTIONS;
    protected readonly orientationOptions = CHART_REPORT_ORIENTATION_OPTIONS;
    protected readonly resolutionOptions = CHART_REPORT_RESOLUTION_OPTIONS;
    protected readonly delimiterOptions = CHART_REPORT_DELIMITER_OPTIONS;
    protected readonly frequencyOptions = CHART_REPORT_FREQUENCY_OPTIONS;
    protected readonly weekdayOptions = CHART_REPORT_WEEKDAY_OPTIONS;
    protected readonly statusOptions = CHART_REPORT_STATUS_OPTIONS;
    protected readonly sideOptions = CHART_REPORT_SIDE_OPTIONS;
    protected readonly sessionOptions = CHART_REPORT_SESSION_OPTIONS;
    protected readonly chatChannelOptions = CHART_REPORT_CHAT_CHANNEL_OPTIONS;
    protected readonly gaugeMax = 100;

    protected readonly modeLabel = computed(
        () => CHART_DEMO_MODE_LABELS[this.mode()],
        { debugName: "chartDemoScheduleReportDialog.modeLabel" },
    );
    protected readonly contextLabel = computed(
        () => chartDemoContextLabel(this.context()),
        { debugName: "chartDemoScheduleReportDialog.contextLabel" },
    );
    protected readonly heading = computed(() => "Schedule chart report", {
        debugName: "chartDemoScheduleReportDialog.heading",
    });
    protected readonly description = computed(
        () => {
            const base = `Captures the current ${this.modeLabel()} view as a scheduled report.`;
            const context = this.contextLabel();
            return context ? `${base} Scope: ${context}.` : base;
        },
        { debugName: "chartDemoScheduleReportDialog.description" },
    );
    protected readonly family = computed(
        () => chartReportModeFamily(this.mode()),
        { debugName: "chartDemoScheduleReportDialog.family" },
    );

    private readonly recipientsResource = resource({
        loader: () => firstValueFrom(this.service.listChartReportRecipients()),
        debugName: "chartDemoScheduleReportDialog.recipients",
    });
    protected readonly recipientsLoading = this.recipientsResource.isLoading;
    protected readonly recipientsError = computed(
        () => {
            const error = this.recipientsResource.error();
            return error
                ? chartDemoErrorMessage(
                      error,
                      "Recipients could not be loaded.",
                  )
                : null;
        },
        { debugName: "chartDemoScheduleReportDialog.recipientsError" },
    );
    protected readonly recipientOptions = computed<readonly DsSelectOption[]>(
        () => {
            if (this.recipientsResource.error()) {
                return [];
            }
            return (this.recipientsResource.value() ?? []).map((recipient) => ({
                value: recipient.id,
                label: recipient.name,
                description: `${recipient.team} - ${recipient.email}`,
            }));
        },
        { debugName: "chartDemoScheduleReportDialog.recipientOptions" },
    );

    protected readonly model = linkedSignal<ChartDemoMode, ReportFormModel>({
        source: () => this.mode(),
        computation: (mode) => ({
            name: `${CHART_DEMO_MODE_LABELS[mode]} report`,
            format: "pdf",
            orientation: "portrait",
            resolution: "1x",
            delimiter: ",",
            includeDataTable: false,
            minVolume: "",
            webhookUrl: "",
            chatChannel: "",
            frequency: "daily",
            startDate: DateService.toISODate(DateService.nowISO()),
            time: "09:00",
            endDate: null,
            dayOfMonth: "1",
            confirmRecurring: false,
        }),
        debugName: "chartDemoScheduleReportDialog.model",
    });

    protected readonly form = form(this.model, (path) => {
        required(path.name);
        validate(path.name, ({ value }) => {
            const trimmed = value().trim();
            if (trimmed.length === 0) {
                return undefined;
            }
            if (trimmed.length < 3 || trimmed.length > 80) {
                return {
                    kind: "length",
                    message: "Report name must be between 3 and 80 characters.",
                };
            }
            return undefined;
        });
        required(path.format);
        required(path.orientation, {
            when: ({ valueOf }) => valueOf(path.format) === "pdf",
        });
        required(path.resolution, {
            when: ({ valueOf }) => valueOf(path.format) === "png",
        });
        required(path.delimiter, {
            when: ({ valueOf }) => valueOf(path.format) === "csv",
        });
        validate(path.minVolume, ({ value }) => {
            const raw = value().trim();
            if (raw.length === 0) {
                return undefined;
            }
            const numeric = Number(raw);
            return Number.isFinite(numeric) && numeric >= 0
                ? undefined
                : {
                      kind: "min-volume",
                      message: "Minimum volume must not be negative.",
                  };
        });
        required(path.webhookUrl, {
            when: () => this.webhookSelected(),
        });
        validate(path.webhookUrl, ({ value }) => {
            if (!this.webhookSelected()) {
                return undefined;
            }
            const current = value().trim();
            if (current.length === 0) {
                return undefined;
            }
            return WEBHOOK_PATTERN.test(current)
                ? undefined
                : {
                      kind: "webhook",
                      message:
                          "Webhook URL must start with http:// or https://.",
                  };
        });
        required(path.chatChannel, {
            when: () => this.chatSelected(),
        });
        required(path.frequency);
        required(path.startDate);
        validate(path.startDate, ({ value }) => {
            const current = value();
            if (!current) {
                return undefined;
            }
            if (!DateService.parseISODate(current).isValid) {
                return { kind: "date", message: "Enter a valid start date." };
            }
            const today = DateService.toISODate(DateService.nowISO());
            if (today && DateService.isBefore(current, today)) {
                return {
                    kind: "past",
                    message: "Start date cannot be in the past.",
                };
            }
            return undefined;
        });
        required(path.time);
        validate(path.time, ({ value }) => {
            const current = value();
            if (!current) {
                return undefined;
            }
            return TIME_PATTERN.test(current)
                ? undefined
                : { kind: "time", message: "Enter a valid time." };
        });
        validate(path.endDate, ({ value, valueOf }) => {
            const current = value();
            if (!current) {
                return undefined;
            }
            if (!DateService.parseISODate(current).isValid) {
                return { kind: "date", message: "Enter a valid end date." };
            }
            const start = valueOf(path.startDate);
            if (start && DateService.isBefore(current, start)) {
                return {
                    kind: "end-date",
                    message: "End date cannot be before the start date.",
                };
            }
            return undefined;
        });
        required(path.dayOfMonth, {
            when: ({ valueOf }) => valueOf(path.frequency) === "monthly",
        });
        validate(path.dayOfMonth, ({ value, valueOf }) => {
            if (valueOf(path.frequency) !== "monthly") {
                return undefined;
            }
            const raw = value().trim();
            if (raw.length === 0) {
                return undefined;
            }
            const numeric = Number(raw);
            return Number.isInteger(numeric) && numeric >= 1 && numeric <= 31
                ? undefined
                : {
                      kind: "day",
                      message: "Day of month must be between 1 and 31.",
                  };
        });
        validate(path.confirmRecurring, ({ value, valueOf }) => {
            const recurring = RECURRING_FREQUENCIES.includes(
                valueOf(path.frequency),
            );
            if (!recurring) {
                return undefined;
            }
            return value()
                ? undefined
                : {
                      kind: "confirm-recurring",
                      message:
                          "Confirm the recurring delivery before scheduling.",
                  };
        });
    });

    protected readonly format = computed(() => this.model().format, {
        debugName: "chartDemoScheduleReportDialog.format",
    });
    protected readonly frequency = computed(() => this.model().frequency, {
        debugName: "chartDemoScheduleReportDialog.frequency",
    });
    protected readonly isRecurring = computed(
        () => RECURRING_FREQUENCIES.includes(this.frequency()),
        { debugName: "chartDemoScheduleReportDialog.isRecurring" },
    );

    protected readonly dateRange = signal<DsDatepickerValue>(null);
    protected readonly statuses = signal<readonly string[]>([
        ...CHART_DEMO_ORDER_STATUS_ORDER,
    ]);
    protected readonly sides = signal<readonly string[]>([
        ...CHART_DEMO_ORDER_SIDE_ORDER,
    ]);
    protected readonly symbols = linkedSignal<
        readonly string[],
        readonly string[]
    >({
        source: () => this.quoteSymbols(),
        computation: (symbols) => [...symbols],
        debugName: "chartDemoScheduleReportDialog.symbols",
    });
    protected readonly quoteSymbolOptions = computed<readonly DsSelectOption[]>(
        () =>
            this.quoteSymbols().map((symbol) => ({
                value: symbol,
                label: symbol,
            })),
        { debugName: "chartDemoScheduleReportDialog.quoteSymbolOptions" },
    );
    protected readonly weekdays = signal<readonly string[]>([
        "mon",
        "tue",
        "wed",
        "thu",
        "fri",
    ]);
    protected readonly sessions = signal<readonly string[]>([
        ...CHART_DEMO_ACTIVITY_SESSIONS,
    ]);
    protected readonly recipientIds = signal<readonly string[]>([]);
    protected readonly emailSelected = signal(false);
    protected readonly chatSelected = signal(false);
    protected readonly webhookSelected = signal(false);
    protected readonly scheduleWeekdays = signal<readonly string[]>([]);
    protected readonly gaugeTarget = signal(CHART_REPORT_GAUGE_TARGET_DEFAULT);

    protected readonly dateRangeError = computed(() => {
        const range = this.dateRangeValue();
        if (!range) {
            return undefined;
        }
        if (range.from && !DateService.parseISODate(range.from).isValid) {
            return "Date range start is invalid.";
        }
        if (range.to && !DateService.parseISODate(range.to).isValid) {
            return "Date range end is invalid.";
        }
        if (
            range.from &&
            range.to &&
            DateService.isAfter(range.from, range.to)
        ) {
            return "Date range end cannot be before start.";
        }
        return undefined;
    });

    protected readonly scopeSelectionError = computed(() => {
        switch (this.family()) {
            case "orders":
                if (this.statuses().length === 0) {
                    return "Select at least one status.";
                }
                if (this.sides().length === 0) {
                    return "Select at least one side.";
                }
                return undefined;
            case "quotes":
                if (this.quoteSymbols().length === 0) {
                    return "No quote symbols are available.";
                }
                if (this.symbols().length === 0) {
                    return "Select at least one symbol.";
                }
                return undefined;
            default:
                if (this.weekdays().length === 0) {
                    return "Select at least one weekday.";
                }
                if (this.sessions().length === 0) {
                    return "Select at least one session.";
                }
                return undefined;
        }
    });

    protected readonly selectedChannels = computed<
        readonly ChartReportChannel[]
    >(
        () => {
            const channels: ChartReportChannel[] = [];
            if (this.emailSelected()) {
                channels.push("email");
            }
            if (this.chatSelected()) {
                channels.push("chat");
            }
            if (this.webhookSelected()) {
                channels.push("webhook");
            }
            return channels;
        },
        { debugName: "chartDemoScheduleReportDialog.selectedChannels" },
    );
    protected readonly deliverySelectionError = computed(() => {
        if (this.recipientIds().length === 0) {
            return "Select at least one recipient.";
        }
        if (this.selectedChannels().length === 0) {
            return "Select at least one delivery channel.";
        }
        return undefined;
    });
    protected readonly weeklyError = computed(() =>
        this.frequency() === "weekly" && this.scheduleWeekdays().length === 0
            ? "Select at least one weekday."
            : undefined,
    );

    private readonly stepDefinitions = computed<readonly WkStepDefinition[]>(
        () => [
            {
                id: "report",
                label: "Report",
                description: "Name and format",
                validate: () => this.isReportValid(),
            },
            {
                id: "scope",
                label: "Data scope",
                description: "Filters for the chart data",
                validate: () => this.isScopeValid(),
            },
            {
                id: "delivery",
                label: "Delivery",
                description: "Recipients and channels",
                validate: () => this.isDeliveryValid(),
            },
            {
                id: "schedule",
                label: "Schedule",
                description: "Delivery timing",
                validate: () => this.isScheduleValid(),
            },
            {
                id: "review",
                label: "Review",
                description: "Confirm and schedule",
                validate: () => this.form.confirmRecurring().valid(),
            },
        ],
    );
    protected readonly flow = new WkStepperFlow({
        steps: () => this.stepDefinitions(),
        isDirty: () => this.isDirty(),
    });

    protected readonly summary = computed(() => {
        const model = this.model();
        const range = this.dateRangeValue();
        const scope =
            this.family() === "orders"
                ? `${this.statuses().length} status(es), ${this.sides().length} side(s)`
                : this.family() === "quotes"
                  ? `${this.symbols().length} symbol(s)${
                        model.minVolume ? `, min volume ${model.minVolume}` : ""
                    }${this.mode() === "gauge" ? `, target ${this.gaugeTarget()}%` : ""}`
                  : `${this.weekdays().length} weekday(s), ${this.sessions().length} session(s)`;
        const dateRange = range
            ? `${range.from ?? "Any"} to ${range.to ?? "Any"}`
            : "All dates";
        const formatLabel = chartReportFormatLabel(model.format);
        const schedule = `${chartReportFrequencyLabel(model.frequency)} at ${model.time ?? "Not set"} from ${model.startDate ?? "Not set"}`;
        const delivery = `${this.recipientIds().length} recipient(s) via ${this.selectedChannels().join(", ") || "no channel"}`;
        return {
            report: `${model.name} (${formatLabel}) - ${this.modeLabel()}`,
            scope: `${scope}; ${dateRange}`,
            delivery,
            schedule: model.endDate
                ? `${schedule} until ${model.endDate}`
                : schedule,
        };
    });

    constructor() {
        this.destroyRef.onDestroy(() => this.destroyed.set(true));
    }

    protected isAttempted(stepId: string): boolean {
        return this.flow.attempted().has(stepId);
    }

    protected errorFor<TValue>(
        field: FieldState<TValue>,
        stepId: string,
    ): string | undefined {
        if (!this.isAttempted(stepId)) {
            return undefined;
        }
        const errors = field.errors();
        if (errors.length === 0) {
            return undefined;
        }
        return errors[0]?.message ?? "Invalid value.";
    }

    protected retryRecipients(): void {
        this.recipientsResource.reload();
    }

    protected onOpenChange(open: boolean): void {
        if (!open) {
            this.closed.emit();
        }
    }

    protected onDateRangeChange(value: DsDatepickerValue): void {
        this.dateRange.set(value);
    }

    protected onSelectionChange(
        setter: { set: (value: readonly string[]) => void },
        value: DsSelectValue,
    ): void {
        if (typeof value === "string") {
            setter.set([value]);
            return;
        }
        if (Array.isArray(value)) {
            setter.set([...value]);
            return;
        }
        setter.set([]);
    }

    protected onGaugeTargetChange(value: DsSliderValue): void {
        if (typeof value === "number") {
            this.gaugeTarget.set(value);
        }
    }

    protected save(): void {
        if (this.saving()) {
            return;
        }
        const request = this.buildRequest();
        this.saving.set(true);
        this.saveError.set(null);
        this.service
            .saveChartReport(request, {
                simulateFailure: this.simulateFailure(),
            })
            .pipe(take(1))
            .subscribe({
                next: (record) => {
                    this.saving.set(false);
                    if (!this.destroyed()) {
                        this.saved.emit(record);
                    }
                },
                error: (error: unknown) => {
                    this.saving.set(false);
                    if (!this.destroyed()) {
                        this.saveError.set(
                            chartDemoErrorMessage(
                                error,
                                "Chart report could not be scheduled.",
                            ),
                        );
                    }
                },
            });
    }

    private dateRangeValue(): DateRangeValue | null {
        const range = this.dateRange();
        if (!range) {
            return null;
        }
        if (typeof range === "string") {
            return { from: range };
        }
        const from = range.start ?? undefined;
        const to = range.end ?? undefined;
        if (!from && !to) {
            return null;
        }
        return { ...(from ? { from } : {}), ...(to ? { to } : {}) };
    }

    private isReportValid(): boolean {
        if (!this.form.name().valid() || !this.form.format().valid()) {
            return false;
        }
        switch (this.format()) {
            case "pdf":
                return this.form.orientation().valid();
            case "png":
                return this.form.resolution().valid();
            case "csv":
                return this.form.delimiter().valid();
            default:
                return false;
        }
    }

    private isScopeValid(): boolean {
        if (
            this.dateRangeError() !== undefined ||
            this.scopeSelectionError() !== undefined
        ) {
            return false;
        }
        if (
            (this.mode() === "bubble" || this.mode() === "scatter") &&
            !this.form.minVolume().valid()
        ) {
            return false;
        }
        return true;
    }

    private isDeliveryValid(): boolean {
        if (
            this.recipientsLoading() ||
            this.recipientsError() ||
            this.deliverySelectionError() !== undefined
        ) {
            return false;
        }
        if (
            this.webhookSelected() &&
            (!this.form.webhookUrl().valid() ||
                this.model().webhookUrl.trim().length === 0)
        ) {
            return false;
        }
        if (
            this.chatSelected() &&
            (!this.form.chatChannel().valid() ||
                this.model().chatChannel.length === 0)
        ) {
            return false;
        }
        return true;
    }

    private isScheduleValid(): boolean {
        if (
            !this.form.frequency().valid() ||
            !this.form.startDate().valid() ||
            !this.form.time().valid() ||
            !this.form.endDate().valid() ||
            this.weeklyError() !== undefined
        ) {
            return false;
        }
        if (this.frequency() === "monthly" && !this.form.dayOfMonth().valid()) {
            return false;
        }
        return true;
    }

    private isDirty(): boolean {
        const model = this.model();
        return (
            model.name !== `${CHART_DEMO_MODE_LABELS[this.mode()]} report` ||
            this.recipientIds().length > 0 ||
            this.selectedChannels().length > 0
        );
    }

    private buildRequest(): ChartReportRequest {
        const model = this.model();
        const range = this.dateRangeValue();
        const scope: ChartReportScope = {
            ...(range?.from ? { dateFrom: range.from } : {}),
            ...(range?.to ? { dateTo: range.to } : {}),
            ...(this.family() === "orders"
                ? {
                      statuses: this.statuses() as ChartReportScope["statuses"],
                      sides: this.sides() as ChartReportScope["sides"],
                  }
                : {}),
            ...(this.family() === "quotes" ? { symbols: this.symbols() } : {}),
            ...(this.family() === "activity"
                ? {
                      weekdays: this.weekdays() as ChartReportScope["weekdays"],
                      sessions: this.sessions() as ChartReportScope["sessions"],
                  }
                : {}),
            ...(this.mode() === "gauge"
                ? { gaugeTarget: this.gaugeTarget() }
                : {}),
            ...((this.mode() === "bubble" || this.mode() === "scatter") &&
            model.minVolume.trim().length > 0
                ? { minVolume: Number(model.minVolume) }
                : {}),
        };
        const channels = this.selectedChannels();
        const schedule = {
            frequency: model.frequency as ChartReportFrequency,
            startDate: model.startDate ?? "",
            time: model.time ?? "",
            ...(this.frequency() === "weekly"
                ? {
                      weekdays: this.scheduleWeekdays() as NonNullable<
                          ChartReportRequest["schedule"]["weekdays"]
                      >,
                  }
                : {}),
            ...(this.frequency() === "monthly"
                ? { dayOfMonth: Number(model.dayOfMonth) }
                : {}),
            ...(model.endDate ? { endDate: model.endDate } : {}),
        };
        const context = this.context();
        return {
            name: model.name.trim(),
            chartMode: this.mode(),
            format: model.format as ChartReportFormat,
            options:
                model.format === "pdf"
                    ? {
                          orientation: model.orientation as
                              "portrait" | "landscape",
                          includeDataTable: model.includeDataTable,
                      }
                    : model.format === "png"
                      ? {
                            resolution: model.resolution as "1x" | "2x",
                            includeDataTable: model.includeDataTable,
                        }
                      : {
                            delimiter: model.delimiter as "," | ";",
                        },
            scope,
            delivery: {
                recipientIds: this.recipientIds(),
                channels,
                ...(this.webhookSelected()
                    ? { webhookUrl: model.webhookUrl.trim() }
                    : {}),
                ...(this.chatSelected()
                    ? { chatChannel: model.chatChannel }
                    : {}),
            },
            schedule,
            ...(context ? { context: { ...context } } : {}),
        };
    }
}
