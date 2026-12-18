import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    output,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "@design-system/ui";

export type DsSnackbarVariant =
    | "neutral"
    | "success"
    | "warning"
    | "danger"
    | "info";

export type DsSnackbarPosition =
    | "top-start"
    | "top-center"
    | "top-end"
    | "bottom-start"
    | "bottom-center"
    | "bottom-end";

export type DsSnackbarDismissReason =
    | "timeout"
    | "action"
    | "close"
    | "escape"
    | "outside"
    | "programmatic";

@Component({
    selector: "ds-snackbar-panel",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DsIcon],
    templateUrl: "./snackbar-panel.html",
    styleUrl: "./snackbar-panel.scss",
    host: {
        "[attr.role]": "role()",
        "[attr.aria-live]": "ariaLive()",
        "[attr.data-position]": "position()",
        "[attr.data-variant]": "variant()",
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsSnackbarPanel {
    readonly message = input.required<string>();
    readonly actionLabel = input<string | undefined>(undefined);
    readonly variant = input<DsSnackbarVariant>("neutral");
    readonly position = input<DsSnackbarPosition>("bottom-center");
    readonly dismissible = input<boolean>(true);
    readonly closeLabel = input<string>("Dismiss notification");
    readonly ariaLive = input<"polite" | "assertive">("polite");
    readonly size = input<DsSize | undefined>(undefined);

    readonly action = output<void>();
    readonly dismiss = output<void>();

    protected readonly role = computed(() =>
        this.ariaLive() === "assertive" ? "alert" : "status",
    );

    protected readonly iconName = computed(() => {
        switch (this.variant()) {
            case "success":
                return "check";
            case "warning":
            case "danger":
                return "alert-triangle";
            case "info":
                return "info";
            default:
                return "bell";
        }
    });
}
