import { Component } from "@angular/core";
import { Stats } from "../app/components/stats";

@Component({
    selector: "app-remote-root",
    imports: [Stats],
    template: `
        <main class="remote-shell">
            <app-stats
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
