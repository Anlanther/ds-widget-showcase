import {
    Component,
    DestroyRef,
    computed,
    inject,
    input,
    linkedSignal,
    output,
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
import {
    CoreDemoService,
    isOrderStatusTransitionAllowed,
    type Order,
    type OrderUpdate,
} from "@core-demo-service/core-demo-service";
import { DsCheckbox, DsInput, DsSelect } from "@design-system/forms";
import { DsStack } from "@design-system/layout";
import {
    DsBanner,
    DsDefinitionItem,
    DsDefinitionList,
} from "@design-system/ui";
import {
    WkStepContent,
    WkStepDefinition,
    WkStepperDialog,
    WkStepperFlow,
} from "@widget-kit/wizard";
import { take } from "rxjs";
import {
    GRID_DEMO_SIDE_SELECT_OPTIONS,
    GRID_DEMO_STATUS_SELECT_OPTIONS,
    GRID_DEMO_TYPE_SELECT_OPTIONS,
    gridDemoSideLabel,
    gridDemoStatusLabel,
    gridDemoTypeLabel,
    isOrderSide,
    isOrderStatus,
    isOrderType,
} from "../../constants/grid-demo-dialogs.constants";
import { GridDemoStore } from "../../state/grid-demo.store";
import { serviceErrorMessage } from "../../utils/error-message.utils";
import { fieldError } from "../../utils/field-error.utils";

interface QuickEditFormModel {
    readonly side: string;
    readonly type: string;
    readonly status: string;
    readonly quantity: string;
    readonly limitPrice: string;
    readonly confirmDestructive: boolean;
}

@Component({
    selector: "app-grid-demo-order-quick-edit-dialog",
    imports: [
        FormField,
        DsBanner,
        DsCheckbox,
        DsInput,
        DsSelect,
        DsStack,
        DsDefinitionList,
        DsDefinitionItem,
        WkStepperDialog,
        WkStepContent,
    ],
    templateUrl: "./grid-demo-order-quick-edit-dialog.html",
})
export class GridDemoOrderQuickEditDialog {
    readonly order = input.required<Order>();
    readonly closed = output<void>();

    private readonly orders = inject(CoreDemoService);
    private readonly store = inject(GridDemoStore);
    private readonly destroyRef = inject(DestroyRef);
    private readonly destroyed = signal(false);
    protected readonly saving = signal(false);
    protected readonly saveError = signal<string | null>(null);

    protected readonly sideOptions = GRID_DEMO_SIDE_SELECT_OPTIONS;
    protected readonly statusOptions = GRID_DEMO_STATUS_SELECT_OPTIONS;
    protected readonly typeOptions = GRID_DEMO_TYPE_SELECT_OPTIONS;

    protected readonly heading = computed(
        () => `Quick edit ${this.order().reference}`,
        { debugName: "gridDemoOrderQuickEditDialog.heading" },
    );
    protected readonly description = computed(
        () =>
            `${this.order().instrumentSymbol} - ${this.order().instrumentName}`,
        { debugName: "gridDemoOrderQuickEditDialog.description" },
    );

    protected readonly model = linkedSignal<Order, QuickEditFormModel>({
        source: () => this.order(),
        computation: (order) => ({
            side: order.side,
            type: order.type,
            status: order.status,
            quantity: String(order.quantity),
            limitPrice:
                order.limitPrice === null ? "" : String(order.limitPrice),
            confirmDestructive: false,
        }),
        debugName: "gridDemoOrderQuickEditDialog.model",
    });

    protected readonly form = form(this.model, (path) => {
        required(path.side);
        required(path.type);
        required(path.status);
        validate(path.status, ({ value }) => {
            const next = value();
            if (!isOrderStatus(next)) {
                return undefined;
            }
            const current = this.order().status;
            if (isOrderStatusTransitionAllowed(current, next)) {
                return undefined;
            }
            return {
                kind: "status-transition",
                message: `${gridDemoStatusLabel(current)} orders cannot be changed to ${gridDemoStatusLabel(next)}.`,
            };
        });
        required(path.quantity);
        disabled(path.limitPrice, {
            when: ({ valueOf }) => valueOf(path.type) === "market",
        });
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
            if (numeric < 1 || numeric > 1_000_000) {
                return {
                    kind: "range",
                    message: "Quantity must be between 1 and 1,000,000.",
                };
            }
            if (numeric < this.order().filledQuantity) {
                return {
                    kind: "filled",
                    message: `Quantity cannot be below the filled quantity (${this.order().filledQuantity}).`,
                };
            }
            return undefined;
        });
        validate(path.limitPrice, ({ value, valueOf }) => {
            if (valueOf(path.type) === "market") {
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
        validate(path.confirmDestructive, ({ value, valueOf }) => {
            const model = {
                side: valueOf(path.side),
                type: valueOf(path.type),
                status: valueOf(path.status),
            };
            if (!this.requiresConfirmationFor(model)) {
                return undefined;
            }
            return value()
                ? undefined
                : {
                      kind: "confirm-destructive",
                      message: "Confirm this change before continuing.",
                  };
        });
    });

    protected readonly isMarket = computed(
        () => this.model().type === "market",
        { debugName: "gridDemoOrderQuickEditDialog.isMarket" },
    );
    protected readonly requiresConfirmation = computed(
        () =>
            this.requiresConfirmationFor({
                side: this.model().side,
                type: this.model().type,
                status: this.model().status,
            }),
        { debugName: "gridDemoOrderQuickEditDialog.requiresConfirmation" },
    );
    private readonly stepDefinitions = computed<readonly WkStepDefinition[]>(
        () => [
            {
                id: "details",
                label: "Details",
                description: "Status, side, type, and quantity",
                validate: () =>
                    this.form.side().valid() &&
                    this.form.type().valid() &&
                    this.form.status().valid() &&
                    this.form.quantity().valid(),
            },
            {
                id: "pricing",
                label: "Pricing",
                description: "Limit price",
                validate: () =>
                    this.isMarket() || this.form.limitPrice().valid(),
            },
            {
                id: "review",
                label: "Review",
                description: "Confirm changes",
                validate: () => this.form.confirmDestructive().valid(),
            },
        ],
    );
    protected readonly flow = new WkStepperFlow({
        steps: () => this.stepDefinitions(),
        isDirty: () => this.isDirty(),
    });

    protected readonly summary = computed(() => {
        const order = this.order();
        const model = this.model();
        return {
            side: `${gridDemoSideLabel(order.side)} -> ${gridDemoSideLabel(model.side)}`,
            type: `${gridDemoTypeLabel(order.type)} -> ${gridDemoTypeLabel(model.type)}`,
            status: `${gridDemoStatusLabel(order.status)} -> ${gridDemoStatusLabel(model.status)}`,
            quantity: `${order.quantity} -> ${model.quantity || "0"}`,
            limitPrice:
                model.type === "market"
                    ? "Market order - no limit price"
                    : `${order.limitPrice ?? "None"} -> ${model.limitPrice || "Not set"}`,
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

    protected onOpenChange(open: boolean): void {
        if (!open) {
            this.closed.emit();
        }
    }

    protected save(): void {
        if (this.saving()) {
            return;
        }
        const order = this.order();
        const model = this.model();
        const side = isOrderSide(model.side) ? model.side : order.side;
        const type = isOrderType(model.type) ? model.type : order.type;
        const status = isOrderStatus(model.status)
            ? model.status
            : order.status;
        const quantity = Number(model.quantity);
        const limitPrice = type === "market" ? null : Number(model.limitPrice);
        const update: OrderUpdate = {
            id: order.id,
            side,
            type,
            status,
            quantity,
            limitPrice,
        };
        this.saving.set(true);
        this.saveError.set(null);
        this.orders
            .saveOrders([update], {
                simulateFailure: this.store.simulateSaveFailure(),
            })
            .pipe(take(1))
            .subscribe({
                next: () => {
                    this.saving.set(false);
                    if (!this.destroyed()) {
                        this.store.completeOrderStepDialog("Order updated.");
                    }
                },
                error: (error: unknown) => {
                    this.saving.set(false);
                    if (!this.destroyed()) {
                        this.saveError.set(
                            serviceErrorMessage(
                                error,
                                "Order could not be saved.",
                            ),
                        );
                    }
                },
            });
    }

    private isDirty(): boolean {
        const order = this.order();
        const model = this.model();
        return (
            model.side !== order.side ||
            model.type !== order.type ||
            model.status !== order.status ||
            model.quantity !== String(order.quantity) ||
            (model.type !== "market" &&
                model.limitPrice !==
                    (order.limitPrice === null ? "" : String(order.limitPrice)))
        );
    }

    private requiresConfirmationFor(model: {
        readonly side: string;
        readonly type: string;
        readonly status: string;
    }): boolean {
        const order = this.order();
        const destructiveStatus =
            (model.status === "cancelled" || model.status === "rejected") &&
            model.status !== order.status;
        const partiallyFilledChange =
            order.status === "partiallyFilled" &&
            (model.side !== order.side || model.type !== order.type);
        return destructiveStatus || partiallyFilledChange;
    }
}
