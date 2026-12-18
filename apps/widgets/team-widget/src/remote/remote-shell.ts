import { Component } from "@angular/core";
import { TeamWidget } from "../app/components/team-widget";

@Component({
    selector: "app-remote-root",
    imports: [TeamWidget],
    template: `
        <main class="remote-shell">
            <app-team-widget
                widgetId="preview"
                workspaceId="preview"
                title="Team Widget"
                subtitle="Standalone remote preview"
                icon="users"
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
