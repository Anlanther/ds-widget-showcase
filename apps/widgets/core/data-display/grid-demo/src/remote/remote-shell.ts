import { Component } from "@angular/core";
import { WidgetPreviewShell } from "@widget-frame/widget-frame";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { GridDemo } from "../app/grid-demo";
import GRID_DEMO_WIDGET_METADATA from "../app/constants/grid-demo.metadata";

@Component({
    selector: "app-remote-root",
    imports: [WidgetPreviewShell, GridDemo],
    template: `
        <main class="remote-shell">
            <app-widget-preview-shell [metadata]="metadata">
                <app-grid-demo [host]="host" />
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
    protected readonly metadata = GRID_DEMO_WIDGET_METADATA;
    protected readonly host: WidgetHostInputs = {
        widgetId: "preview",
        workspaceId: "preview",
        appId: "preview",
        onAction: () => undefined,
    };
}
