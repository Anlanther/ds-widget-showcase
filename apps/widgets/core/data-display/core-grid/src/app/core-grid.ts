import { Component, effect, inject, input } from "@angular/core";
import { DsBadge, DsButton, DsDesignSystemService } from "@design-system/ui";
import {
    DsButtonToggleGroup,
    type DsButtonToggleOption,
    type DsButtonToggleValue,
} from "@design-system/forms";
import {
    InteropMessageType,
    createInteropMessage,
    injectInterop,
} from "@interop/interop";
import { widgetHostIdentity } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetFrame, WidgetFrameHeader } from "@widget-frame/widget-frame";
import type { Order } from "@order-service/order-service";
import {
    enableGridDevValidations,
    type GridActionContext,
    type GridCellActionEvent,
} from "@widget-kit/grid";
import { CoreGridEditableGrid } from "./components/core-grid-editable-grid/core-grid-editable-grid";
import { CoreGridServerGrid } from "./components/core-grid-server-grid/core-grid-server-grid";
import { CoreGridGridSession } from "./state/core-grid-grid-session";
import { CoreGridStore } from "./state/core-grid.store";

enableGridDevValidations();

@Component({
    selector: "app-core-grid",
    imports: [
        WidgetFrame,
        WidgetFrameHeader,
        DsBadge,
        DsButton,
        DsButtonToggleGroup,
        CoreGridEditableGrid,
        CoreGridServerGrid,
    ],
    providers: [CoreGridStore, CoreGridGridSession],
    templateUrl: "./core-grid.html",
    styleUrl: "./core-grid.scss",
    host: {
        "data-test": "core-grid-root",
    },
})
export class CoreGrid {
    readonly host = input.required<WidgetHostInputs>();

    private readonly identity = widgetHostIdentity(this.host);
    private readonly interop = injectInterop(this.identity);
    private readonly designSystem = inject(DsDesignSystemService);
    protected readonly store = inject(CoreGridStore);
    protected readonly grid = inject(CoreGridGridSession);
    protected readonly modeOptions: readonly DsButtonToggleOption[] = [
        {
            value: "editable",
            label: "Editable grid",
            testId: "core-grid-mode-editable",
        },
        {
            value: "server",
            label: "Server-paged grid",
            testId: "core-grid-mode-server",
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
            { debugName: "coreGrid.densitySync" },
        );
        effect(
            () => {
                const editMode = this.store.editMode();
                void editMode;
                this.grid.refreshEditMode();
            },
            { debugName: "coreGrid.editModeSync" },
        );
    }

    protected requestEdit(): void {
        this.host().onAction({ type: "edit" });
    }

    protected requestRemove(): void {
        this.host().onAction({ type: "remove" });
    }

    protected requestToggleCollapse(): void {
        this.host().onAction({ type: "toggle-collapse" });
    }

    protected onModeChange(value: DsButtonToggleValue): void {
        if (value === "editable" || value === "server") {
            this.grid.setMode(value);
        }
    }

    private onCellAction(event: GridCellActionEvent<Order>): void {
        const reference = event.data?.reference ?? event.rowId ?? "unknown row";
        const message = `Grid action "${event.actionId}" on ${reference}`;
        this.interop.publish(
            createInteropMessage(InteropMessageType.Info, { text: message }),
        );
        this.host().onAction({ type: "notify", message });
    }
}
