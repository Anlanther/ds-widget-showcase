import { Component, effect, inject, input } from "@angular/core";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCardIconTone,
    DsDesignSystemService,
} from "@design-system/ui";
import {
    InteropMessageType,
    createInteropMessage,
    injectInterop,
} from "@interop/interop";
import type { WidgetActionHandler } from "@shared-state/shared-state";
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
        CoreGridEditableGrid,
        CoreGridServerGrid,
    ],
    providers: [CoreGridStore, CoreGridGridSession],
    templateUrl: "./core-grid.html",
    styleUrl: "./core-grid.scss",
})
export class CoreGrid {
    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly tags = input<readonly string[]>([]);
    readonly cols = input<number | undefined>(undefined);
    readonly rows = input<number | undefined>(undefined);
    readonly manageable = input<boolean>(false);
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly appId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    private readonly interop = injectInterop({
        appId: this.appId,
        workspaceId: this.workspaceId,
        widgetId: this.widgetId,
    });
    private readonly designSystem = inject(DsDesignSystemService);
    protected readonly store = inject(CoreGridStore);
    protected readonly grid = inject(CoreGridGridSession);
    protected readonly gridContext: GridActionContext<Order> = {
        onCellAction: (event) => this.onCellAction(event),
        getRowId: (data) => data.id,
    };

    constructor() {
        this.store.connectHost({
            appId: this.appId,
            workspaceId: this.workspaceId,
            widgetId: this.widgetId,
            onAction: this.onAction,
        });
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
        this.onAction()?.({ type: "edit" });
    }

    protected requestRemove(): void {
        this.onAction()?.({ type: "remove" });
    }

    private onCellAction(event: GridCellActionEvent<Order>): void {
        const reference = event.data?.reference ?? event.rowId ?? "unknown row";
        const message = `Grid action "${event.actionId}" on ${reference}`;
        this.interop.publish(
            createInteropMessage(InteropMessageType.Info, { text: message }),
        );
        this.onAction()?.({ type: "notify", message });
    }
}
