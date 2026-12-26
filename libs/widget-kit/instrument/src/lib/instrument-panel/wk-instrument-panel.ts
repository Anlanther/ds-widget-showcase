import { Component, computed, input, model, output } from "@angular/core";
import { DsButton, DsEmptyState } from "@design-system/ui";
import {
    InteropMessageType,
    injectInterop,
    isResearchInstrumentSelectedPayload,
} from "@interop/interop";
import type { InteropIdentity } from "@interop/interop";

@Component({
    selector: "wk-instrument-panel",
    imports: [DsButton, DsEmptyState],
    templateUrl: "./wk-instrument-panel.html",
    styleUrl: "./wk-instrument-panel.scss",
    host: {
        class: "wk-instrument-panel",
    },
})
export class WkInstrumentPanel {
    readonly identity = input.required<InteropIdentity>();
    readonly selectedInstrumentId = model<string | null>(null);
    readonly loading = input<boolean>(false);
    readonly errorMessage = input<string | null>(null);
    readonly emptyIcon = input<string>("target");
    readonly emptyHeading = input<string>("No instrument selected");
    readonly emptyDescription = input.required<string>();
    readonly loadingHeading = input<string>("Loading");
    readonly loadingDescription = input<string>(
        "Resolving the selected instrument...",
    );
    readonly errorHeading = input<string>("Selected instrument unavailable");
    readonly retryLabel = input<string>("Retry");
    readonly testIdPrefix = input<string>("");

    readonly retry = output<void>();

    private readonly interop = injectInterop({
        appId: computed(() => this.identity().appId()),
        workspaceId: computed(() => this.identity().workspaceId()),
        widgetId: computed(() => this.identity().widgetId()),
    });

    constructor() {
        this.interop.subscribe(
            InteropMessageType.ResearchInstrumentSelected,
            (message) => {
                if (!isResearchInstrumentSelectedPayload(message.payload)) {
                    return;
                }
                this.selectedInstrumentId.set(message.payload.instrumentId);
            },
        );
    }

    protected testId(suffix: string): string | null {
        const prefix = this.testIdPrefix();
        return prefix ? `${prefix}-${suffix}` : null;
    }

    protected requestRetry(): void {
        this.retry.emit();
    }
}
