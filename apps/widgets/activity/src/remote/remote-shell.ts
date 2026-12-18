import { Component } from "@angular/core";
import { Activity } from "../app/components/activity";

@Component({
    selector: "app-remote-root",
    imports: [Activity],
    template: `
        <main class="remote-shell">
            <app-activity
                widgetId="preview"
                workspaceId="preview"
                title="Activity Widget"
                subtitle="Standalone remote preview"
                icon="clock"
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
