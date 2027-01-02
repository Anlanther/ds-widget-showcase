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
    type Employee,
    type Order,
    type OrderAccount,
    type OrderAllocationConfiguration,
    type OrderAllocationTargetNode,
    type OrderConfiguration,
    type OrderRecurrenceFrequency,
    type OrderScheduleConfiguration,
} from "@core-demo-service/core-demo-service";
import {
    DsAutocomplete,
    DsCheckbox,
    DsInput,
    DsRadioGroup,
    DsSelect,
    DsSlider,
    DsToggle,
    type DsAutocompleteOption,
    type DsSelectOption,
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
import { DsDialog } from "@design-system/overlays";
import { DsCalendar, DsDatepicker, DsTimepicker } from "@design-system/pickers";
import type { DsDatepickerValue } from "@design-system/pickers";
import {
    DsTree,
    type DsTreeItem,
    type DsTreeItemFactory,
} from "@design-system/tree";
import {
    WkStepContent,
    WkStepDefinition,
    WkStepperDialog,
    WkStepperFlow,
} from "@widget-kit/wizard";
import { firstValueFrom, forkJoin, take } from "rxjs";
import {
    GRID_DEMO_EXECUTION_MODE_OPTIONS,
    GRID_DEMO_FREQUENCY_OPTIONS,
    GRID_DEMO_RISK_THRESHOLD_DEFAULT,
    GRID_DEMO_TREE_MAX_HEIGHT,
} from "../../constants/grid-demo-dialogs.constants";
import { GridDemoStore } from "../../state/grid-demo.store";
import { serviceErrorMessage } from "../../utils/error-message.utils";
import { fieldError } from "../../utils/field-error.utils";
import {
    collectTargetIds,
    isLeafTarget,
    mapAllocationTargets,
} from "../../utils/order-allocation.mapper";

interface ConfigureFormModel {
    readonly scheduleMode: string;
    readonly startDate: string | null;
    readonly startTime: string | null;
    readonly frequency: string;
    readonly interval: string;
    readonly splitEnabled: boolean;
    readonly accountId: string;
    readonly requiresApproval: boolean;
    readonly approverId: string;
    readonly riskThreshold: number;
    readonly acknowledge: boolean;
}

interface ConfigureTreeState {
    readonly nodes: readonly DsTreeItem[];
    readonly selectedId: string | null;
    readonly expandedIds: readonly string[];
}

interface ActiveRange {
    readonly start: string;
    readonly end: string;
}

interface ConfigureData {
    readonly configuration: OrderConfiguration;
    readonly accounts: readonly OrderAccount[];
    readonly allocationTargets: readonly OrderAllocationTargetNode[];
    readonly employees: readonly Employee[];
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

@Component({
    selector: "app-grid-demo-order-configure-dialog",
    imports: [
        FormField,
        DsAutocomplete,
        DsCheckbox,
        DsInput,
        DsRadioGroup,
        DsSelect,
        DsSlider,
        DsToggle,
        DsStack,
        DsBanner,
        DsBannerAction,
        DsButton,
        DsDefinitionItem,
        DsDefinitionList,
        DsSpinner,
        DsDialog,
        DsCalendar,
        DsDatepicker,
        DsTimepicker,
        DsTree,
        WkStepperDialog,
        WkStepContent,
    ],
    templateUrl: "./grid-demo-order-configure-dialog.html",
})
export class GridDemoOrderConfigureDialog {
    readonly order = input.required<Order>();
    readonly closed = output<void>();

    private readonly service = inject(CoreDemoService);
    private readonly store = inject(GridDemoStore);
    private readonly destroyRef = inject(DestroyRef);
    private readonly destroyed = signal(false);
    private nextTreeId = 1;
    protected readonly saving = signal(false);
    protected readonly saveError = signal<string | null>(null);

    protected readonly executionModeOptions = GRID_DEMO_EXECUTION_MODE_OPTIONS;
    protected readonly frequencyOptions = GRID_DEMO_FREQUENCY_OPTIONS;
    protected readonly treeMaxHeight = GRID_DEMO_TREE_MAX_HEIGHT;

    protected readonly heading = computed(
        () => `Configure ${this.order().reference}`,
        { debugName: "gridDemoOrderConfigureDialog.heading" },
    );
    protected readonly todayIso = computed(
        () => DateService.toISODate(DateService.nowISO()) ?? undefined,
        { debugName: "gridDemoOrderConfigureDialog.todayIso" },
    );

    private readonly dataResource = resource({
        loader: () => {
            const orderId = this.order().id;
            return firstValueFrom(
                forkJoin({
                    configuration: this.service.getOrderConfiguration(orderId),
                    accounts: this.service.listOrderAccounts(),
                    allocationTargets: this.service.listAllocationTargets(),
                    employees: this.service.listEmployees(),
                }),
            );
        },
        debugName: "gridDemoOrderConfigureDialog.data",
    });

    protected readonly loading = this.dataResource.isLoading;
    protected readonly loadError = computed(
        () => {
            const error = this.dataResource.error();
            if (!error) {
                return null;
            }
            return serviceErrorMessage(
                error,
                "Order configuration could not be loaded.",
            );
        },
        { debugName: "gridDemoOrderConfigureDialog.loadError" },
    );
    private readonly loaded = computed(
        () => {
            if (this.dataResource.error()) {
                return null;
            }
            return this.dataResource.value() ?? null;
        },
        { debugName: "gridDemoOrderConfigureDialog.loaded" },
    );

    protected readonly accountOptions = computed<readonly DsSelectOption[]>(
        () =>
            (this.loaded()?.accounts ?? []).map((account) => ({
                value: account.id,
                label: account.label,
            })),
        { debugName: "gridDemoOrderConfigureDialog.accountOptions" },
    );
    protected readonly approverOptions = computed<
        readonly DsAutocompleteOption[]
    >(
        () =>
            (this.loaded()?.employees ?? []).map((employee) => ({
                value: String(employee.employeeId),
                label:
                    employee.orgHierarchy[employee.orgHierarchy.length - 1] ??
                    `Employee ${employee.employeeId}`,
                description: employee.jobTitle,
            })),
        { debugName: "gridDemoOrderConfigureDialog.approverOptions" },
    );

    private readonly formSource = computed(
        () => ({
            order: this.order(),
            configuration: this.loaded()?.configuration ?? null,
        }),
        { debugName: "gridDemoOrderConfigureDialog.formSource" },
    );

    protected readonly model = linkedSignal<
        {
            readonly order: Order;
            readonly configuration: OrderConfiguration | null;
        },
        ConfigureFormModel
    >({
        source: this.formSource,
        computation: ({ order, configuration }) => ({
            scheduleMode: configuration?.schedule.mode ?? "immediate",
            startDate: configuration?.schedule.startDate ?? null,
            startTime: configuration?.schedule.startTime ?? null,
            frequency: configuration?.schedule.frequency ?? "daily",
            interval:
                configuration?.schedule.interval === undefined
                    ? "1"
                    : String(configuration.schedule.interval),
            splitEnabled: configuration?.allocation.splitEnabled ?? false,
            accountId: configuration?.allocation.accountId ?? order.accountId,
            requiresApproval:
                configuration?.allocation.requiresApproval ?? false,
            approverId: configuration?.allocation.approverId ?? "",
            riskThreshold:
                configuration?.allocation.riskThreshold ??
                GRID_DEMO_RISK_THRESHOLD_DEFAULT,
            acknowledge: false,
        }),
        debugName: "gridDemoOrderConfigureDialog.model",
    });

    protected readonly form = form(this.model, (path) => {
        required(path.scheduleMode);
        required(path.startDate, {
            when: ({ valueOf }) => valueOf(path.scheduleMode) !== "immediate",
        });
        validate(path.startDate, ({ value, valueOf }) => {
            if (valueOf(path.scheduleMode) === "immediate") {
                return undefined;
            }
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
        required(path.startTime, {
            when: ({ valueOf }) => valueOf(path.scheduleMode) !== "immediate",
        });
        validate(path.startTime, ({ value, valueOf }) => {
            if (valueOf(path.scheduleMode) === "immediate") {
                return undefined;
            }
            const current = value();
            if (!current) {
                return undefined;
            }
            return TIME_PATTERN.test(current)
                ? undefined
                : { kind: "time", message: "Enter a valid time." };
        });
        required(path.frequency, {
            when: ({ valueOf }) => valueOf(path.scheduleMode) === "recurring",
        });
        required(path.interval, {
            when: ({ valueOf }) => valueOf(path.scheduleMode) === "recurring",
        });
        validate(path.interval, ({ value, valueOf }) => {
            if (valueOf(path.scheduleMode) !== "recurring") {
                return undefined;
            }
            const raw = value().trim();
            if (raw.length === 0) {
                return undefined;
            }
            const numeric = Number(raw);
            if (!Number.isInteger(numeric) || numeric < 1 || numeric > 30) {
                return {
                    kind: "interval",
                    message: "Interval must be between 1 and 30.",
                };
            }
            return undefined;
        });
        required(path.accountId, {
            when: ({ valueOf }) => !valueOf(path.splitEnabled),
        });
        validate(path.acknowledge, ({ value, valueOf }) => {
            const needsAcknowledgement =
                valueOf(path.scheduleMode) !== "immediate" ||
                valueOf(path.requiresApproval);
            if (!needsAcknowledgement) {
                return undefined;
            }
            return value()
                ? undefined
                : {
                      kind: "acknowledge",
                      message:
                          "Acknowledge the schedule or approval before saving.",
                  };
        });
    });

    protected readonly scheduleMode = computed(
        () => this.model().scheduleMode,
        { debugName: "gridDemoOrderConfigureDialog.scheduleMode" },
    );
    protected readonly isScheduled = computed(
        () => this.scheduleMode() !== "immediate",
        { debugName: "gridDemoOrderConfigureDialog.isScheduled" },
    );
    protected readonly isRecurring = computed(
        () => this.scheduleMode() === "recurring",
        { debugName: "gridDemoOrderConfigureDialog.isRecurring" },
    );
    protected readonly splitEnabled = computed(
        () => this.model().splitEnabled,
        { debugName: "gridDemoOrderConfigureDialog.splitEnabled" },
    );
    protected readonly requiresApproval = computed(
        () => this.model().requiresApproval,
        { debugName: "gridDemoOrderConfigureDialog.requiresApproval" },
    );
    protected readonly needsAcknowledgement = computed(
        () => this.isScheduled() || this.requiresApproval(),
        { debugName: "gridDemoOrderConfigureDialog.needsAcknowledgement" },
    );
    protected readonly approverError = computed<string | undefined>(
        () => {
            if (!this.model().requiresApproval) {
                return undefined;
            }
            const value = this.model().approverId;
            if (!value) {
                return "Select an approver.";
            }
            const known = (this.loaded()?.employees ?? []).some(
                (employee) => String(employee.employeeId) === value,
            );
            return known ? undefined : "Select an approver from the list.";
        },
        { debugName: "gridDemoOrderConfigureDialog.approverError" },
    );

    private readonly treeSource = computed(() => this.loaded(), {
        debugName: "gridDemoOrderConfigureDialog.treeSource",
    });
    private readonly treeState = linkedSignal<
        ConfigureData | null,
        ConfigureTreeState
    >({
        source: this.treeSource,
        computation: (data) => {
            const nodes = mapAllocationTargets(data?.allocationTargets ?? []);
            const allocation = data?.configuration?.allocation;
            return {
                nodes,
                selectedId: allocation?.selectedTargetId ?? null,
                expandedIds: nodes.map((node) => node.id),
            };
        },
        debugName: "gridDemoOrderConfigureDialog.treeState",
    });
    protected readonly treeNodes = computed(() => this.treeState().nodes, {
        debugName: "gridDemoOrderConfigureDialog.treeNodes",
    });
    protected readonly treeSelectedId = computed(
        () => this.treeState().selectedId,
        { debugName: "gridDemoOrderConfigureDialog.treeSelectedId" },
    );
    protected readonly treeExpandedIds = computed(
        () => this.treeState().expandedIds,
        { debugName: "gridDemoOrderConfigureDialog.treeExpandedIds" },
    );
    protected readonly treeItemFactory: DsTreeItemFactory = () => ({
        id: `alloc-target-${this.nextTreeId++}`,
        label: "New target",
    });

    protected readonly activeRange = linkedSignal<
        OrderScheduleConfiguration | null,
        DsDatepickerValue
    >({
        source: () => this.loaded()?.configuration?.schedule ?? null,
        computation: (schedule) =>
            schedule?.activeFrom && schedule?.activeTo
                ? { start: schedule.activeFrom, end: schedule.activeTo }
                : null,
        debugName: "gridDemoOrderConfigureDialog.activeRange",
    });

    protected readonly activeRangeError = computed(() => {
        if (!this.isRecurring()) {
            return undefined;
        }
        const range = this.activeRange();
        if (!range || typeof range === "string") {
            return "Select an active period range.";
        }
        if (!range.start || !range.end) {
            return "Select both an active period start and end.";
        }
        if (
            !DateService.parseISODate(range.start).isValid ||
            !DateService.parseISODate(range.end).isValid
        ) {
            return "Active period contains an invalid date.";
        }
        if (DateService.isAfter(range.start, range.end)) {
            return "Active period end cannot be before start.";
        }
        const today = DateService.toISODate(DateService.nowISO());
        if (today && DateService.isBefore(range.start, today)) {
            return "Active period cannot start in the past.";
        }
        return undefined;
    });

    protected readonly treeError = computed(() => {
        if (!this.model().splitEnabled) {
            return undefined;
        }
        const state = this.treeState();
        if (state.nodes.length === 0) {
            return "Add at least one allocation target.";
        }
        if (!state.selectedId) {
            return "Select an allocation target.";
        }
        if (!isLeafTarget(state.nodes, state.selectedId)) {
            return "Select a leaf allocation target.";
        }
        return undefined;
    });

    private readonly stepDefinitions = computed<readonly WkStepDefinition[]>(
        () => [
            {
                id: "schedule",
                label: "Schedule",
                description: "Execution timing",
                validate: () => this.isScheduleValid(),
            },
            {
                id: "allocation",
                label: "Allocation",
                description: "Targets and approval",
                validate: () => this.isAllocationValid(),
            },
            {
                id: "review",
                label: "Review",
                description: "Confirm configuration",
                validate: () => this.form.acknowledge().valid(),
            },
        ],
    );
    protected readonly flow = new WkStepperFlow({
        steps: () => this.stepDefinitions(),
        isDirty: () => this.isDirty(),
    });

    protected readonly summary = computed(() => {
        const model = this.model();
        const tree = this.treeState();
        const range = this.activeRange();
        let schedule = "Immediate";
        if (model.scheduleMode === "scheduled") {
            schedule =
                `${model.startDate ?? "Not set"} ${model.startTime ?? ""}`.trim();
        } else if (model.scheduleMode === "recurring") {
            const rangeText =
                range && typeof range !== "string" && range.start && range.end
                    ? `${range.start} to ${range.end}`
                    : "No active period";
            schedule = `${model.frequency} every ${model.interval || "1"} - ${rangeText}`;
        }
        const allocation = model.splitEnabled
            ? `Split across targets, selected ${tree.selectedId ?? "none"}`
            : `Account ${model.accountId || "Not set"}`;
        const approval = model.requiresApproval
            ? `Approver ${model.approverId || "Not set"}, risk threshold ${model.riskThreshold}`
            : "No approval required";
        return { schedule, allocation, approval };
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
        return fieldError(field, this.isAttempted(stepId));
    }

    protected retry(): void {
        this.dataResource.reload();
    }

    protected onOpenChange(open: boolean): void {
        if (!open) {
            this.closed.emit();
        }
    }

    protected onActiveRangeChange(value: DsDatepickerValue): void {
        this.activeRange.set(value);
    }

    protected onApproverChange(value: string): void {
        this.model.update((model) => ({ ...model, approverId: value }));
    }

    protected onRiskThresholdChange(value: DsSliderValue): void {
        if (typeof value === "number") {
            this.model.update((model) => ({
                ...model,
                riskThreshold: value,
            }));
        }
    }

    protected onTreeNodesChange(nodes: readonly DsTreeItem[]): void {
        this.treeState.update((state) => ({ ...state, nodes }));
    }

    protected onTreeSelectionChange(selectedId: string | null): void {
        this.treeState.update((state) => ({ ...state, selectedId }));
    }

    protected onTreeExpandedChange(expandedIds: readonly string[]): void {
        this.treeState.update((state) => ({ ...state, expandedIds }));
    }

    protected save(): void {
        if (this.saving()) {
            return;
        }
        const order = this.order();
        const model = this.model();
        const range = this.activeRangeValue();
        const schedule = this.buildSchedule(model, range);
        const allocation = this.buildAllocation(model);
        this.saving.set(true);
        this.saveError.set(null);
        this.service
            .saveOrderConfiguration(
                order.id,
                { schedule, allocation },
                {
                    simulateFailure: this.store.simulateSaveFailure(),
                },
            )
            .pipe(take(1))
            .subscribe({
                next: () => {
                    this.saving.set(false);
                    if (!this.destroyed()) {
                        this.store.completeOrderStepDialog("Order configured.");
                    }
                },
                error: (error: unknown) => {
                    this.saving.set(false);
                    if (!this.destroyed()) {
                        this.saveError.set(
                            serviceErrorMessage(
                                error,
                                "Order configuration could not be saved.",
                            ),
                        );
                    }
                },
            });
    }

    private isScheduleValid(): boolean {
        const form = this.form;
        if (!form.scheduleMode().valid()) {
            return false;
        }
        if (this.scheduleMode() === "immediate") {
            return true;
        }
        if (!form.startDate().valid() || !form.startTime().valid()) {
            return false;
        }
        if (!this.isRecurring()) {
            return true;
        }
        return (
            form.frequency().valid() &&
            form.interval().valid() &&
            this.activeRangeError() === undefined
        );
    }

    private isAllocationValid(): boolean {
        const model = this.model();
        const allocationValid = model.splitEnabled
            ? this.treeError() === undefined
            : this.form.accountId().valid();
        const approvalValid =
            !model.requiresApproval || this.approverError() === undefined;
        return allocationValid && approvalValid;
    }

    private activeRangeValue(): ActiveRange | null {
        const range = this.activeRange();
        if (!range || typeof range === "string") {
            return null;
        }
        if (!range.start || !range.end) {
            return null;
        }
        return { start: range.start, end: range.end };
    }

    private buildSchedule(
        model: ConfigureFormModel,
        range: ActiveRange | null,
    ): OrderScheduleConfiguration {
        if (model.scheduleMode === "immediate") {
            return { mode: "immediate" };
        }
        if (model.scheduleMode === "scheduled") {
            return {
                mode: "scheduled",
                startDate: model.startDate ?? "",
                startTime: model.startTime ?? "",
            };
        }
        return {
            mode: "recurring",
            startDate: model.startDate ?? "",
            startTime: model.startTime ?? "",
            frequency: model.frequency as OrderRecurrenceFrequency,
            interval: Number(model.interval),
            ...(range ? { activeFrom: range.start, activeTo: range.end } : {}),
        };
    }

    private buildAllocation(
        model: ConfigureFormModel,
    ): OrderAllocationConfiguration {
        const tree = this.treeState();
        const approval = model.requiresApproval
            ? {
                  approverId: model.approverId,
                  riskThreshold: model.riskThreshold,
              }
            : {};
        if (model.splitEnabled) {
            return {
                splitEnabled: true,
                targets: collectTargetIds(tree.nodes),
                ...(tree.selectedId
                    ? { selectedTargetId: tree.selectedId }
                    : {}),
                requiresApproval: model.requiresApproval,
                ...approval,
            };
        }
        return {
            splitEnabled: false,
            accountId: model.accountId,
            requiresApproval: model.requiresApproval,
            ...approval,
        };
    }

    private isDirty(): boolean {
        const model = this.model();
        const order = this.order();
        return (
            model.scheduleMode !== "immediate" ||
            model.splitEnabled ||
            model.accountId !== order.accountId ||
            model.requiresApproval
        );
    }
}
