import { Component } from "@angular/core";
import { StatsWidget } from "../lib/components/stats-widget";

@Component({
    selector: "app-remote-root",
    imports: [StatsWidget],
    template: `
        <main class="remote-shell">
            <app-stats-widget
                widgetId="preview"
                workspaceId="preview"
                title="Stats widget"
                subtitle="Standalone remote preview"
                icon="chart"
            />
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
export class RemoteShell {}
