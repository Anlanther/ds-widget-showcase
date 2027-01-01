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
    type GridActionContext,
    type GridCellActionEvent,
} from "@widget-kit/grid";
import { GridDemoEditableGrid } from "./components/grid-demo-editable-grid/grid-demo-editable-grid";
import { GridDemoServerGrid } from "./components/grid-demo-server-grid/grid-demo-server-grid";
import { GridDemoGridSession } from "./state/grid-demo-grid-session";
import { GridDemoStore } from "./state/grid-demo.store";

enableGridDevValidations();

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
        if (value === "editable" || value === "server") {
            this.grid.setMode(value);
        }
    }

    private onCellAction(event: GridCellActionEvent<Order>): void {
        const reference = event.data?.reference ?? event.rowId ?? "unknown row";
        const message = `Grid action "${event.actionId}" on ${reference}`;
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
