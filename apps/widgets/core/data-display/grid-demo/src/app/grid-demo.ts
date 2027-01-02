import { Component, effect, inject, input } from "@angular/core";
import {
    DsButton,
    DsDesignSystemService,
    DsEmptyState,
} from "@design-system/ui";
import {
    DsButtonToggleGroup,
    DsCheckbox,
    type DsButtonToggleOption,
    type DsButtonToggleValue,
} from "@design-system/forms";
import {
    InteropMessageType,
    createInteropMessage,
    injectInterop,
} from "@interop/interop";
import type { CoreDemoPayload } from "@interop/interop";
import { widgetHostIdentity } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetContent } from "@widget-frame/widget-frame";
import type { Order } from "@core-demo-service/core-demo-service";
import {
    enableGridDevValidations,
    initializeGridEnterpriseLicense,
    type GridActionContext,
    type GridCellActionEvent,
} from "@widget-kit/grid";
import { GridDemoEditableGrid } from "./components/grid-demo-editable-grid/grid-demo-editable-grid";
import { GridDemoFinanceGrid } from "./components/grid-demo-finance-grid/grid-demo-finance-grid";
import { GridDemoHrGrid } from "./components/grid-demo-hr-grid/grid-demo-hr-grid";
import { GridDemoInventoryGrid } from "./components/grid-demo-inventory-grid/grid-demo-inventory-grid";
import { GridDemoPerformanceGrid } from "./components/grid-demo-performance-grid/grid-demo-performance-grid";
import { GridDemoServerGrid } from "./components/grid-demo-server-grid/grid-demo-server-grid";
import type { GridDemoCellActionMessage } from "./models/grid-demo.model";
import { GridDemoGridSession } from "./state/grid-demo-grid-session";
import { GridDemoStore } from "./state/grid-demo.store";
import { gridDemoStepDialogKindForAction } from "./utils/grid-demo-actions.utils";

enableGridDevValidations();
initializeGridEnterpriseLicense();

@Component({
    selector: "app-grid-demo",
    imports: [
        WidgetContent,
        DsButton,
        DsButtonToggleGroup,
        DsEmptyState,
        DsCheckbox,
        GridDemoEditableGrid,
        GridDemoServerGrid,
        GridDemoFinanceGrid,
        GridDemoHrGrid,
        GridDemoInventoryGrid,
        GridDemoPerformanceGrid,
    ],
    providers: [GridDemoStore, GridDemoGridSession],
    templateUrl: "./grid-demo.html",
    styleUrl: "./grid-demo.scss",
    host: {
        "data-test": "grid-demo-root",
    },
})
export class GridDemo {
    readonly host = input.required<WidgetHostInputs>();

    private readonly identity = widgetHostIdentity(this.host);
    private readonly interop = injectInterop(this.identity);
    private readonly designSystem = inject(DsDesignSystemService);
    protected readonly store = inject(GridDemoStore);
    protected readonly grid = inject(GridDemoGridSession);
    protected readonly modeOptions: readonly DsButtonToggleOption[] = [
        {
            value: "editable",
            label: "Editable grid",
            testId: "grid-demo-mode-editable",
        },
        {
            value: "server",
            label: "Server-paged grid",
            testId: "grid-demo-mode-server",
        },
        {
            value: "finance",
            label: "Finance",
            testId: "grid-demo-mode-finance",
        },
        {
            value: "hr",
            label: "HR",
            testId: "grid-demo-mode-hr",
        },
        {
            value: "inventory",
            label: "Inventory",
            testId: "grid-demo-mode-inventory",
        },
        {
            value: "performance",
            label: "Performance",
            testId: "grid-demo-mode-performance",
        },
    ];
    protected readonly gridContext: GridActionContext<Order> = {
        onCellAction: (event) => this.onCellAction(event),
        getRowId: (data) => data.id,
    };

    constructor() {
        this.store.connectHost(this.host);
        effect(
            () => {
                const density = this.designSystem.density();
                void density;
                this.grid.refreshForDensity();
            },
            { debugName: "gridDemo.densitySync" },
        );
        effect(
            () => {
                const editMode = this.store.editMode();
                void editMode;
                this.grid.refreshEditMode();
            },
            { debugName: "gridDemo.editModeSync" },
        );
    }

    protected onModeChange(value: DsButtonToggleValue): void {
        if (
            value === "editable" ||
            value === "server" ||
            value === "finance" ||
            value === "hr" ||
            value === "inventory" ||
            value === "performance"
        ) {
            this.grid.setMode(value);
        }
    }

    protected onGridAction(message: GridDemoCellActionMessage): void {
        this.publishGridAction(message.actionId, message.reference);
    }

    private onCellAction(event: GridCellActionEvent<Order>): void {
        const dialogKind = gridDemoStepDialogKindForAction(event.actionId);
        if (dialogKind) {
            if (event.data) {
                this.store.openOrderStepDialog(dialogKind, event.data);
            }
            return;
        }
        const reference = event.data?.reference ?? event.rowId ?? "unknown row";
        this.publishGridAction(event.actionId, reference);
    }

    private publishGridAction(actionId: string, reference: string): void {
        const message = `Grid action "${actionId}" on ${reference}`;
        const payload: CoreDemoPayload = {
            source: "grid-demo",
            topic: "cell-action",
            detail: message,
        };
        this.interop.publish(
            createInteropMessage(InteropMessageType.CoreDemo, payload),
        );
        this.host().onAction({ type: "notify", message });
    }
}
