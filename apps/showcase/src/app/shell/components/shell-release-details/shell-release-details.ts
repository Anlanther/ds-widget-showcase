import {
    Component,
    DestroyRef,
    ElementRef,
    inject,
    signal,
    viewChild,
} from "@angular/core";
import { DsOverlayRef, DsOverlayService } from "@design-system/overlays";
import { DsIconButton } from "@design-system/ui";
import { ReleaseDetailsPanel } from "./release-details-panel";

const PANEL_ID = "showcase-release-details-panel";

@Component({
    selector: "app-shell-release-details",
    imports: [DsIconButton],
    templateUrl: "./shell-release-details.html",
    styleUrl: "./shell-release-details.scss",
})
export class ShellReleaseDetails {
    private readonly overlay = inject(DsOverlayService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly trigger = viewChild("trigger", { read: ElementRef });
    private overlayRef: DsOverlayRef | null = null;

    protected readonly panelId = PANEL_ID;
    protected readonly open = signal(false, {
        debugName: "shellReleaseDetails.open",
    });

    constructor() {
        this.destroyRef.onDestroy(() => {
            this.overlayRef?.close("programmatic");
            this.overlayRef = null;
        });
    }

    protected toggle(): void {
        if (this.overlayRef) {
            this.overlayRef.close("programmatic");
            return;
        }
        const anchor = this.trigger()?.nativeElement as HTMLElement | undefined;
        if (!anchor) {
            return;
        }
        this.overlayRef = this.overlay.openComponent({
            component: ReleaseDetailsPanel,
            inputs: { id: PANEL_ID },
            anchor,
            placement: "bottom-end",
            zIndex: "dropdown",
            interactive: true,
            closeOnEscape: true,
            closeOnOutsidePointer: true,
            focusOnOpen: true,
            restoreFocus: true,
            setup: (componentRef) => {
                componentRef.instance.dismiss.subscribe(() => {
                    this.overlayRef?.close("programmatic");
                });
            },
            onClose: () => {
                this.overlayRef = null;
                this.open.set(false);
            },
        });
        this.open.set(true);
    }
}
