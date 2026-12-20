import {
    Component,
    Directive,
    computed,
    contentChild,
    input,
    output,
} from "@angular/core";
import {
    DsBadge,
    DsButton,
    DsCardIconTone,
    DsDragHandle,
    DsEmptyState,
    DsHeader,
    DsHeaderAction,
    DsIconButton,
} from "@design-system/ui";

@Directive({
    selector: "[widgetFrameHeader]",
})
export class WidgetFrameHeader {}

@Directive({
    selector: "[widgetFrameFooter]",
})
export class WidgetFrameFooter {}

@Component({
    selector: "app-widget-frame",
    imports: [
        DsBadge,
        DsButton,
        DsDragHandle,
        DsEmptyState,
        DsHeader,
        DsHeaderAction,
        DsIconButton,
    ],
    templateUrl: "./widget-frame.html",
    styleUrl: "./widget-frame.scss",
})
export class WidgetFrame {
    private readonly headerContent = contentChild(WidgetFrameHeader);
    private readonly footer = contentChild(WidgetFrameFooter);

    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly tags = input<readonly string[]>([]);
    readonly cols = input<number | undefined>(undefined);
    readonly rows = input<number | undefined>(undefined);
    readonly manageable = input<boolean>(false);
    readonly loading = input<boolean>(false);
    readonly loadingLabel = input<string>("Loading");
    readonly error = input<string | undefined>(undefined);
    readonly errorTitle = input<string>("Something went wrong");
    readonly showRetry = input<boolean>(true);
    readonly retryLabel = input<string>("Retry");

    readonly edit = output<void>();
    readonly remove = output<void>();
    readonly retry = output<void>();

    protected readonly hasHeaderContent = computed(() =>
        Boolean(this.headerContent()),
    );
    protected readonly hasFooter = computed(() => Boolean(this.footer()));
    protected readonly hasToolbar = computed(
        () =>
            this.manageable() ||
            this.tags().length > 0 ||
            (this.cols() !== undefined && this.rows() !== undefined),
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
}
