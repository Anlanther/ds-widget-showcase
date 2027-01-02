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
import {
    FormField,
    disabled,
    form,
    required,
    validate,
} from "@angular/forms/signals";
import type { FieldState } from "@angular/forms/signals";
import { DateService } from "@date-service/date-service";
import {
    CoreDemoService,
    type AccountRoutingProfile,
    type Order,
    type OrderAccount,
    type OrderRoutingPreview,
    type OrderRoutingPreviewRequest,
    type VenueCapabilities,
} from "@core-demo-service/core-demo-service";
import {
    DsCheckbox,
    DsInput,
    DsSelect,
    DsToggle,
    type DsSelectOption,
    type DsSelectValue,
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
import { DsDatepicker, DsTimepicker } from "@design-system/pickers";
import {
    WkStepContent,
    WkStepDefinition,
    WkStepperDialog,
    WkStepperFlow,
} from "@widget-kit/wizard";
import { firstValueFrom, take } from "rxjs";
import { GridDemoStore } from "../../state/grid-demo.store";
import { serviceErrorMessage } from "../../utils/error-message.utils";
import { fieldError } from "../../utils/field-error.utils";

interface RoutingFormModel {
    readonly quantity: string;
    readonly limitPrice: string;
    readonly scheduledEnabled: boolean;
    readonly scheduledDate: string | null;
    readonly scheduledTime: string | null;
    readonly settlementDate: string | null;
    readonly overrideOrderType: boolean;
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

@Component({
    selector: "app-grid-demo-order-routing-dialog",
    imports: [
        FormField,
        DsCheckbox,
        DsInput,
        DsSelect,
        DsToggle,
        DsStack,
        DsBanner,
        DsBannerAction,
        DsButton,
        DsDefinitionItem,
        DsDefinitionList,
        DsSpinner,
        DsDialog,
        DsDatepicker,
        DsTimepicker,
        WkStepperDialog,
        WkStepContent,
    ],
    templateUrl: "./grid-demo-order-routing-dialog.html",
})
export class GridDemoOrderRoutingDialog {
    readonly order = input.required<Order>();
    readonly closed = output<void>();

    private readonly service = inject(CoreDemoService);
    private readonly store = inject(GridDemoStore);
    private readonly destroyRef = inject(DestroyRef);
    private readonly destroyed = signal(false);
    protected readonly saving = signal(false);
    protected readonly saveError = signal<string | null>(null);

    protected readonly heading = computed(
        () => `Route ${this.order().reference}`,
        { debugName: "gridDemoOrderRoutingDialog.heading" },
    );
    protected readonly todayIso = computed(
        () => DateService.toISODate(DateService.nowISO()) ?? undefined,
        { debugName: "gridDemoOrderRoutingDialog.todayIso" },
    );

    protected readonly accountId = linkedSignal<Order, string>({
        source: () => this.order(),
        computation: (order) => order.accountId,
        debugName: "gridDemoOrderRoutingDialog.accountId",
    });

    private readonly accountsResource = resource({
        loader: () => firstValueFrom(this.service.listOrderAccounts()),
        debugName: "gridDemoOrderRoutingDialog.accounts",
    });
    protected readonly accountsLoading = this.accountsResource.isLoading;
    protected readonly accountsError = computed(
        () => {
            const error = this.accountsResource.error();
            return error
                ? serviceErrorMessage(error, "Accounts could not be loaded.")
                : null;
        },
        { debugName: "gridDemoOrderRoutingDialog.accountsError" },
    );
    protected readonly accountOptions = computed<readonly DsSelectOption[]>(
        () => {
            if (this.accountsResource.error()) {
                return [];
            }
            return (this.accountsResource.value() ?? []).map((account) => ({
                value: account.id,
                label: `${account.label} (${account.currency})`,
            }));
        },
        { debugName: "gridDemoOrderRoutingDialog.accountOptions" },
    );
    protected readonly selectedAccount = computed<OrderAccount | null>(() => {
        if (this.accountsResource.error()) {
            return null;
        }
        return (
            (this.accountsResource.value() ?? []).find(
                (account) => account.id === this.accountId(),
            ) ?? null
        );
    });

    private readonly profileResource = resource({
        params: () => this.accountId(),
        loader: ({ params }) =>
            firstValueFrom(this.service.getAccountRoutingProfile(params)),
        debugName: "gridDemoOrderRoutingDialog.profile",
    });
    protected readonly profileLoading = this.profileResource.isLoading;
    protected readonly profileError = computed(
        () => {
            const error = this.profileResource.error();
            return error
                ? serviceErrorMessage(
                      error,
                      "Routing profile could not be loaded.",
                  )
                : null;
        },
        { debugName: "gridDemoOrderRoutingDialog.profileError" },
    );
    private readonly profile = computed<AccountRoutingProfile | null>(
        () => {
            if (
                this.profileResource.error() ||
                this.profileResource.isLoading()
            ) {
                return null;
            }
            return this.profileResource.value() ?? null;
        },
        { debugName: "gridDemoOrderRoutingDialog.profile" },
    );
    protected readonly venueOptions = computed<readonly DsSelectOption[]>(
        () =>
            (this.profile()?.venues ?? []).map((venue) => ({
                value: venue.id,
                label: venue.name,
            })),
        { debugName: "gridDemoOrderRoutingDialog.venueOptions" },
    );
    protected readonly venueId = linkedSignal<
        AccountRoutingProfile | null,
        string
    >({
        source: () => this.profile(),
        computation: (profile) => profile?.defaultVenueId ?? "",
        debugName: "gridDemoOrderRoutingDialog.venueId",
    });

    private readonly capabilitiesResource = resource({
        params: () => this.venueId(),
        loader: ({ params }) =>
            params
                ? firstValueFrom(this.service.getVenueCapabilities(params))
                : Promise.resolve(null),
        debugName: "gridDemoOrderRoutingDialog.capabilities",
    });
    protected readonly capabilitiesLoading =
        this.capabilitiesResource.isLoading;
    protected readonly capabilitiesError = computed(
        () => {
            const error = this.capabilitiesResource.error();
            return error
                ? serviceErrorMessage(
                      error,
                      "Venue capabilities could not be loaded.",
                  )
                : null;
        },
        { debugName: "gridDemoOrderRoutingDialog.capabilitiesError" },
    );
    protected readonly capabilities = computed<VenueCapabilities | null>(
        () => {
            if (
                this.capabilitiesResource.error() ||
                this.capabilitiesResource.isLoading()
            ) {
                return null;
            }
            return this.capabilitiesResource.value() ?? null;
        },
        { debugName: "gridDemoOrderRoutingDialog.capabilities" },
    );

    protected readonly formModel = linkedSignal<Order, RoutingFormModel>({
        source: () => this.order(),
        computation: (order) => ({
            quantity: String(order.quantity),
            limitPrice:
                order.limitPrice === null ? "" : String(order.limitPrice),
            scheduledEnabled: false,
            scheduledDate: null,
            scheduledTime: null,
            settlementDate: null,
            overrideOrderType: false,
        }),
        debugName: "gridDemoOrderRoutingDialog.formModel",
    });

    protected readonly requiresOverride = computed(
        () => {
            const capabilities = this.capabilities();
            return Boolean(
                capabilities &&
                !capabilities.supportedOrderTypes.includes(this.order().type),
            );
        },
        { debugName: "gridDemoOrderRoutingDialog.requiresOverride" },
    );
    protected readonly maxTradableQuantity = computed<number | null>(() => {
        const capabilities = this.capabilities();
        const account = this.selectedAccount();
        if (!capabilities || !account) {
            return null;
        }
        const limitPrice = Number(this.formModel().limitPrice);
        const price =
            this.order().type !== "market" &&
            Number.isFinite(limitPrice) &&
            limitPrice > 0
                ? limitPrice
                : capabilities.referencePrice > 0
                  ? capabilities.referencePrice
                  : 1;
        return Math.max(
            0,
            Math.min(
                capabilities.maxQuantity,
                Math.floor(account.buyingPower / price),
                Math.floor(account.maxOrderValue / price),
            ),
        );
    });
    protected readonly earliestSettlementDate = computed(() => {
        const capabilities = this.capabilities();
        if (!capabilities) {
            return undefined;
        }
        return (
            DateService.toISODate(
                DateService.addTenor(
                    DateService.nowISO(),
                    `${capabilities.settlementDays}D`,
                ),
            ) ?? undefined
        );
    });

    protected readonly form = form(this.formModel, (path) => {
        required(path.quantity);
        validate(path.quantity, ({ value }) => {
            const raw = value().trim();
            if (raw.length === 0) {
                return undefined;
            }
            const numeric = Number(raw);
            if (!Number.isInteger(numeric)) {
                return {
                    kind: "integer",
                    message: "Quantity must be a whole number.",
                };
            }
            const capabilities = this.capabilities();
            if (capabilities && numeric < capabilities.minQuantity) {
                return {
                    kind: "min",
                    message: `Quantity must be at least ${capabilities.minQuantity}.`,
                };
            }
            const maxTradable = this.maxTradableQuantity();
            if (capabilities && maxTradable !== null && numeric > maxTradable) {
                return {
                    kind: "max",
                    message: `Quantity cannot exceed ${maxTradable}.`,
                };
            }
            return undefined;
        });
        disabled(path.limitPrice, {
            when: () => this.order().type === "market",
        });
        validate(path.limitPrice, ({ value }) => {
            if (this.order().type === "market") {
                return undefined;
            }
            const raw = value().trim();
            if (raw.length === 0) {
                return {
                    kind: "limit-required",
                    message:
                        "Limit price is required for limit and stop orders.",
                };
            }
            const numeric = Number(raw);
            if (!Number.isFinite(numeric) || numeric <= 0) {
                return {
                    kind: "limit-positive",
                    message: "Limit price must be greater than 0.",
                };
            }
            return undefined;
        });
        required(path.scheduledDate, {
            when: ({ valueOf }) =>
                valueOf(path.scheduledEnabled) &&
                (this.capabilities()?.supportsScheduled ?? false),
        });
        validate(path.scheduledDate, ({ value, valueOf }) => {
            if (
                !valueOf(path.scheduledEnabled) ||
                !(this.capabilities()?.supportsScheduled ?? false)
            ) {
                return undefined;
            }
            const current = value();
            if (!current) {
                return undefined;
            }
            if (!DateService.parseISODate(current).isValid) {
                return {
                    kind: "date",
                    message: "Enter a valid schedule date.",
                };
            }
            const today = DateService.toISODate(DateService.nowISO());
            if (today && DateService.isBefore(current, today)) {
                return {
                    kind: "past",
                    message: "Schedule date cannot be in the past.",
                };
            }
            return undefined;
        });
        required(path.scheduledTime, {
            when: ({ valueOf }) =>
                valueOf(path.scheduledEnabled) &&
                (this.capabilities()?.supportsScheduled ?? false),
        });
        validate(path.scheduledTime, ({ value, valueOf }) => {
            if (
                !valueOf(path.scheduledEnabled) ||
                !(this.capabilities()?.supportsScheduled ?? false)
            ) {
                return undefined;
            }
            const current = value();
            if (!current) {
                return undefined;
            }
            if (!TIME_PATTERN.test(current)) {
                return { kind: "time", message: "Enter a valid time." };
            }
            const capabilities = this.capabilities();
            const today = DateService.toISODate(DateService.nowISO());
            if (
                capabilities &&
                today &&
                valueOf(path.scheduledDate) === today &&
                current >= capabilities.cutOffTime
            ) {
                return {
                    kind: "cutoff",
                    message: `Time must be before the venue cut-off (${capabilities.cutOffTime}).`,
                };
            }
            return undefined;
        });
        required(path.settlementDate, {
            when: () => this.capabilities()?.requiresSettlementDate ?? false,
        });
        validate(path.settlementDate, ({ value }) => {
            const current = value();
            if (!current) {
                return undefined;
            }
            if (!DateService.parseISODate(current).isValid) {
                return {
                    kind: "date",
                    message: "Enter a valid settlement date.",
                };
            }
            const earliest = this.earliestSettlementDate();
            if (earliest && DateService.isBefore(current, earliest)) {
                return {
                    kind: "settlement",
                    message: `Settlement date must be on or after ${earliest}.`,
                };
            }
            return undefined;
        });
        validate(path.overrideOrderType, ({ value }) => {
            if (!this.requiresOverride()) {
                return undefined;
            }
            return value()
                ? undefined
                : {
                      kind: "override",
                      message: "Confirm the override to route this order type.",
                  };
        });
    });

    private readonly stepDefinitions = computed<readonly WkStepDefinition[]>(
        () => [
            {
                id: "account",
                label: "Account",
                description: "Select the routing account",
                validate: () =>
                    Boolean(this.accountId()) &&
                    this.accountOptions().some(
                        (option) => option.value === this.accountId(),
                    ),
            },
            {
                id: "venue",
                label: "Venue",
                description: "Choose venue and quantity",
                validate: () => this.isVenueValid(),
            },
            {
                id: "schedule",
                label: "Schedule",
                description: "Timing and settlement",
                validate: () => this.isScheduleValid(),
            },
            {
                id: "review",
                label: "Review",
                description: "Confirm routing",
                validate: () =>
                    !this.previewLoading() &&
                    !this.previewError() &&
                    this.preview() !== null,
            },
        ],
    );
    protected readonly flow = new WkStepperFlow({
        steps: () => this.stepDefinitions(),
        isDirty: () => this.isDirty(),
    });

    protected readonly previewRequest =
        computed<OrderRoutingPreviewRequest | null>(
            () => {
                if (this.flow.currentStep()?.id !== "review") {
                    return null;
                }
                return this.buildRoutingRequest();
            },
            { debugName: "gridDemoOrderRoutingDialog.previewRequest" },
        );

    private readonly previewResource = resource({
        params: () => this.previewRequest(),
        loader: ({ params }) =>
            params
                ? firstValueFrom(this.service.previewOrderRouting(params))
                : Promise.resolve(null),
        debugName: "gridDemoOrderRoutingDialog.preview",
    });
    protected readonly previewLoading = this.previewResource.isLoading;
    protected readonly previewError = computed(
        () => {
            const error = this.previewResource.error();
            return error
                ? serviceErrorMessage(
                      error,
                      "Routing preview could not be loaded.",
                  )
                : null;
        },
        { debugName: "gridDemoOrderRoutingDialog.previewError" },
    );
    protected readonly preview = computed<OrderRoutingPreview | null>(
        () => {
            if (
                this.previewResource.error() ||
                this.previewResource.isLoading()
            ) {
                return null;
            }
            return this.previewResource.value() ?? null;
        },
        { debugName: "gridDemoOrderRoutingDialog.preview" },
    );

    protected readonly summary = computed(() => {
        const account = this.selectedAccount();
        const capabilities = this.capabilities();
        const model = this.formModel();
        const scheduled =
            model.scheduledEnabled &&
            capabilities?.supportsScheduled &&
            model.scheduledDate &&
            model.scheduledTime
                ? `${model.scheduledDate} ${model.scheduledTime}`
                : "Immediate";
        return {
            account: account?.label ?? this.accountId(),
            venue: capabilities?.venueName ?? this.venueId(),
            quantity: model.quantity || "0",
            limitPrice:
                this.order().type === "market"
                    ? "Market order - no limit price"
                    : model.limitPrice || "Not set",
            schedule: scheduled,
            settlement: capabilities?.requiresSettlementDate
                ? model.settlementDate || "Not set"
                : "Not required",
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
        return fieldError(field, this.isAttempted(stepId));
    }

    protected retryAccounts(): void {
        this.accountsResource.reload();
    }

    protected retryProfile(): void {
        this.profileResource.reload();
    }

    protected retryCapabilities(): void {
        this.capabilitiesResource.reload();
    }

    protected retryPreview(): void {
        this.previewResource.reload();
    }

    protected onOpenChange(open: boolean): void {
        if (!open) {
            this.closed.emit();
        }
    }

    protected onAccountChange(value: DsSelectValue): void {
        if (typeof value !== "string") {
            return;
        }
        this.accountId.set(value);
        this.resetDownstreamFields();
    }

    protected onVenueChange(value: DsSelectValue): void {
        if (typeof value !== "string") {
            return;
        }
        this.venueId.set(value);
        this.resetDownstreamFields();
    }

    protected save(): void {
        if (this.saving()) {
            return;
        }
        const request = this.buildRoutingRequest();
        if (!request) {
            return;
        }
        this.saving.set(true);
        this.saveError.set(null);
        this.service
            .submitOrderRouting(request, {
                simulateFailure: this.store.simulateSaveFailure(),
            })
            .pipe(take(1))
            .subscribe({
                next: () => {
                    this.saving.set(false);
                    if (!this.destroyed()) {
                        this.store.completeOrderStepDialog("Order routed.");
                    }
                },
                error: (error: unknown) => {
                    this.saving.set(false);
                    if (!this.destroyed()) {
                        this.saveError.set(
                            serviceErrorMessage(
                                error,
                                "Order could not be routed.",
                            ),
                        );
                    }
                },
            });
    }

    private resetDownstreamFields(): void {
        this.formModel.update((model) => ({
            ...model,
            scheduledEnabled: false,
            scheduledDate: null,
            scheduledTime: null,
            settlementDate: null,
            overrideOrderType: false,
        }));
    }

    private isVenueValid(): boolean {
        if (
            !this.profile() ||
            this.profileLoading() ||
            this.profileError() ||
            !this.venueId()
        ) {
            return false;
        }
        if (
            !this.capabilities() ||
            this.capabilitiesLoading() ||
            this.capabilitiesError()
        ) {
            return false;
        }
        return (
            this.form.quantity().valid() &&
            (this.order().type === "market" ||
                this.form.limitPrice().valid()) &&
            this.form.overrideOrderType().valid()
        );
    }

    private isScheduleValid(): boolean {
        const capabilities = this.capabilities();
        if (!capabilities) {
            return false;
        }
        const model = this.formModel();
        const scheduledValid =
            !model.scheduledEnabled ||
            !capabilities.supportsScheduled ||
            (this.form.scheduledDate().valid() &&
                this.form.scheduledTime().valid());
        const settlementValid =
            !capabilities.requiresSettlementDate ||
            this.form.settlementDate().valid();
        return scheduledValid && settlementValid;
    }

    private scheduledAt(
        model: RoutingFormModel,
        capabilities: VenueCapabilities | null,
    ): string | undefined {
        if (
            !model.scheduledEnabled ||
            !capabilities?.supportsScheduled ||
            !model.scheduledDate ||
            !model.scheduledTime
        ) {
            return undefined;
        }
        if (
            !DateService.parseISODate(model.scheduledDate).isValid ||
            !TIME_PATTERN.test(model.scheduledTime)
        ) {
            return undefined;
        }
        const parsed = DateService.parse(
            `${model.scheduledDate}T${model.scheduledTime}:00`,
        );
        if (!parsed.isValid) {
            return undefined;
        }
        return DateService.toISOString(parsed) ?? undefined;
    }

    private buildRoutingRequest(): OrderRoutingPreviewRequest | null {
        const capabilities = this.capabilities();
        if (
            !capabilities ||
            !this.venueId() ||
            !this.accountId() ||
            !this.form.quantity().valid()
        ) {
            return null;
        }
        if (this.order().type !== "market" && !this.form.limitPrice().valid()) {
            return null;
        }
        const model = this.formModel();
        const quantity = Number(model.quantity);
        if (!Number.isFinite(quantity)) {
            return null;
        }
        const scheduledAt = this.scheduledAt(model, capabilities);
        return {
            orderId: this.order().id,
            accountId: this.accountId(),
            venueId: this.venueId(),
            quantity,
            limitPrice:
                this.order().type === "market"
                    ? null
                    : Number(model.limitPrice),
            ...(scheduledAt ? { scheduledAt } : {}),
            ...(model.settlementDate
                ? { settlementDate: model.settlementDate }
                : {}),
            overrideOrderType: model.overrideOrderType,
        };
    }

    private isDirty(): boolean {
        const order = this.order();
        const model = this.formModel();
        return (
            this.accountId() !== order.accountId ||
            model.quantity !== String(order.quantity) ||
            model.limitPrice !==
                (order.limitPrice === null ? "" : String(order.limitPrice)) ||
            model.scheduledEnabled ||
            model.overrideOrderType
        );
    }
}
