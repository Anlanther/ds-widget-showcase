import { Component } from "@angular/core";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetPreviewShell } from "@widget-frame/widget-frame";
import { ConfigChart } from "../app/config-chart";
import CONFIG_CHART_WIDGET_METADATA from "../app/constants/config-chart.metadata";

@Component({
    selector: "app-remote-root",
    imports: [WidgetPreviewShell, ConfigChart],
    template: `
        <main class="remote-shell">
            <app-widget-preview-shell [metadata]="metadata">
                <app-config-chart [host]="host" />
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
            height: 640px;
            margin: 0 auto;
        }
    `,
})
export class RemoteShell {
    protected readonly metadata = CONFIG_CHART_WIDGET_METADATA;
    protected readonly host: WidgetHostInputs = {
        widgetId: "preview",
        workspaceId: "preview",
        appId: "preview",
        onAction: () => undefined,
    };
}
