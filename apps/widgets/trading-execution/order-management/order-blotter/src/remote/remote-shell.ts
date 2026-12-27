import { Component } from "@angular/core";
import { WidgetPreviewShell } from "@widget-frame/widget-frame";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { OrderBlotter } from "../app/order-blotter";
import ORDER_BLOTTER_WIDGET_METADATA from "../app/constants/order-blotter.metadata";

@Component({
    selector: "app-remote-root",
    imports: [WidgetPreviewShell, OrderBlotter],
    template: `
        <main class="remote-shell">
            <app-widget-preview-shell [metadata]="metadata">
                <app-order-blotter [host]="host" />
            </app-widget-preview-shell>
        </main>
    `,
    styles: `
        :host {
            display: block;
            min-height: 100vh;
            padding: var(--ds-space-6);
            background: var(--ds-color-background);
        }

        .remote-shell {
            max-width: 720px;
            margin: 0 auto;
            height: 640px;
        }
    `,
})
export class RemoteShell {
    protected readonly metadata = ORDER_BLOTTER_WIDGET_METADATA;
    protected readonly host: WidgetHostInputs = {
        widgetId: "preview",
        workspaceId: "preview",
        appId: "preview",
        onAction: () => undefined,
    };
}
