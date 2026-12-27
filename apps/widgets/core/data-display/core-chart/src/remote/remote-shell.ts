import { Component } from "@angular/core";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { CoreChart } from "../app/core-chart";
import CORE_CHART_WIDGET_METADATA from "../app/constants/core-chart.metadata";

@Component({
    selector: "app-remote-root",
    imports: [CoreChart],
    template: `
        <main class="remote-shell">
            <app-core-chart [host]="host" />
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
        }
    `,
})
export class RemoteShell {
    protected readonly metadata = CORE_CHART_WIDGET_METADATA;
    protected readonly host: WidgetHostInputs = {
        widgetId: "preview",
        workspaceId: "preview",
        appId: "preview",
        title: "Core Chart Widget",
        subtitle: "Standalone remote preview",
        icon: "chart",
        iconTone: "primary",
        badgeVariant: "neutral",
        tags: this.metadata.tags,
        cols: this.metadata.defaultCols,
        rows: this.metadata.defaultRows,
        manageable: false,
        collapsible: false,
        collapsed: false,
        hideHeader: this.metadata.frame?.hideHeader ?? false,
        transparentBackground:
            this.metadata.frame?.transparentBackground ?? false,
        onAction: () => undefined,
    };
}
