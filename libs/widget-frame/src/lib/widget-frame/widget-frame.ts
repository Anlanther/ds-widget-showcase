import {
    Component,
    Directive,
    computed,
    contentChild,
    input,
    output,
} from "@angular/core";
import {
    DsButton,
    DsCardIconTone,
    DsDragHandle,
    DsEmptyState,
    DsIconButton,
    DsIconTile,
} from "@design-system/ui";

@Directive({
    selector: "[widgetFrameHeader]",
})
export class WidgetFrameHeader {}

@Directive({
    selector: "[widgetFrameFooter]",
})
export class WidgetFrameFooter {}

let nextFrameId = 0;

@Component({
    selector: "app-widget-frame",
    imports: [DsButton, DsDragHandle, DsEmptyState, DsIconButton, DsIconTile],
    templateUrl: "./widget-frame.html",
    styleUrl: "./widget-frame.scss",
})
export class WidgetFrame {
    private readonly headerContent = contentChild(WidgetFrameHeader);
    private readonly footer = contentChild(WidgetFrameFooter);
    protected readonly contentId = `widget-frame-content-${++nextFrameId}`;

    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly tags = input<readonly string[]>([]);
    readonly cols = input<number | undefined>(undefined);
    readonly rows = input<number | undefined>(undefined);
    readonly manageable = input<boolean>(false);
    readonly collapsible = input<boolean>(false);
    readonly collapsed = input<boolean>(false);
    readonly hideHeader = input<boolean>(false);
    readonly transparentBackground = input<boolean>(false);
    readonly loading = input<boolean>(false);
    readonly loadingLabel = input<string>("Loading");
    readonly error = input<string | undefined>(undefined);
    readonly errorTitle = input<string>("Something went wrong");
    readonly showRetry = input<boolean>(true);
    readonly retryLabel = input<string>("Retry");

    readonly edit = output<void>();
    readonly remove = output<void>();
    readonly retry = output<void>();
    readonly toggleCollapse = output<void>();

    protected readonly effectiveCollapsed = computed(
        () => !this.hideHeader() && this.collapsed(),
    );
    protected readonly hasHeaderContent = computed(() =>
        Boolean(this.headerContent()),
    );
    protected readonly hasFooter = computed(() => Boolean(this.footer()));
    protected readonly hasSize = computed(
        () => this.cols() !== undefined && this.rows() !== undefined,
    );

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
}
