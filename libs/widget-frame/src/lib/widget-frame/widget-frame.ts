import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, input, output } from "@angular/core";
import type { TemplateRef } from "@angular/core";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCardIconTone,
    DsDragHandle,
    DsEmptyState,
    DsIconButton,
    DsIconTile,
} from "@design-system/ui";

export type WidgetFrameVariant = "workspace" | "window" | "preview";

let nextFrameId = 0;

@Component({
    selector: "app-widget-frame",
    imports: [
        NgTemplateOutlet,
        DsBadge,
        DsButton,
        DsDragHandle,
        DsEmptyState,
        DsIconButton,
        DsIconTile,
    ],
    templateUrl: "./widget-frame.html",
    styleUrl: "./widget-frame.scss",
})
export class WidgetFrame {
    protected readonly contentId = `widget-frame-content-${++nextFrameId}`;

    readonly variant = input<WidgetFrameVariant>("workspace");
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
    readonly collapsible = input<boolean>(false);
    readonly collapsed = input<boolean>(false);
    readonly hideHeader = input<boolean>(false);
    /** Optional widget-provided template rendered inside the frame header or headerless strip. */
    readonly headerTemplate = input<TemplateRef<unknown> | undefined>(
        undefined,
    );
    readonly transparentBackground = input<boolean>(false);
    readonly movable = input<boolean>(false);
    readonly maximized = input<boolean>(false);
    readonly canMaximize = input<boolean>(false);
    readonly canClose = input<boolean>(false);
    readonly loading = input<boolean>(false);
    readonly loadingLabel = input<string>("Loading");
    readonly error = input<string | undefined>(undefined);
    readonly errorTitle = input<string>("Something went wrong");
    readonly showRetry = input<boolean>(true);
    readonly retryLabel = input<string>("Retry");
    readonly readOnly = input<boolean>(false);

    readonly edit = output<void>();
    readonly remove = output<void>();
    readonly retry = output<void>();
    readonly toggleCollapse = output<void>();
    readonly close = output<void>();
    readonly toggleMaximize = output<void>();
    readonly moveStart = output<PointerEvent>();

    protected readonly isWorkspace = computed(
        () => this.variant() === "workspace",
    );
    protected readonly isWindow = computed(() => this.variant() === "window");
    protected readonly isHeaderless = computed(
        () => !this.isWindow() && this.hideHeader(),
    );
    protected readonly isCollapsed = computed(
        () => this.isWorkspace() && !this.hideHeader() && this.collapsed(),
    );
    protected readonly hasSize = computed(
        () =>
            this.isWorkspace() &&
            this.cols() !== undefined &&
            this.rows() !== undefined,
    );
    protected readonly showMoveHandle = computed(
        () => this.isWindow() && this.movable() && !this.maximized(),
    );
    protected readonly showWorkspaceMaximize = computed(
        () => this.isWorkspace() && this.canMaximize() && !this.isCollapsed(),
    );
    protected readonly showWorkspaceDragHandle = computed(
        () =>
            this.isWorkspace() &&
            !this.isCollapsed() &&
            this.manageable() &&
            !this.maximized(),
    );
    protected readonly showWorkspaceCollapse = computed(
        () => this.isWorkspace() && this.collapsible() && !this.maximized(),
    );
    protected readonly showFloatingRestore = computed(
        () =>
            this.isWorkspace() &&
            this.isHeaderless() &&
            this.canMaximize() &&
            this.maximized(),
    );
    protected readonly maximizeIcon = computed(() =>
        this.maximized() ? "minimize" : "maximize",
    );
    protected readonly maximizeLabel = computed(() => {
        const maximized = this.maximized();
        if (this.isWorkspace()) {
            return maximized
                ? `Restore ${this.title()}`
                : `Maximize ${this.title()}`;
        }
        return maximized ? "Restore dialog" : "Maximize dialog";
    });

    protected onEdit(): void {
        this.edit.emit();
    }

    protected onRemove(): void {
        this.remove.emit();
    }

    protected onRetry(): void {
        this.retry.emit();
    }

    protected onToggleCollapse(): void {
        this.toggleCollapse.emit();
    }

    protected onClose(): void {
        this.close.emit();
    }

    protected onToggleMaximize(): void {
        this.toggleMaximize.emit();
    }

    protected onMoveStart(event: PointerEvent): void {
        this.moveStart.emit(event);
    }
}
