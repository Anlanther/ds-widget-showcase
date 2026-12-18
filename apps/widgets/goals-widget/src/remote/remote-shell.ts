import { Component } from "@angular/core";
import { GoalsWidget } from "../lib/components/goals-widget";

@Component({
    selector: "app-remote-root",
    imports: [GoalsWidget],
    template: `
        <main class="remote-shell">
            <app-goals-widget
                widgetId="preview"
                workspaceId="preview"
                title="Goals Widget"
                subtitle="Standalone remote preview"
                icon="target"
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
