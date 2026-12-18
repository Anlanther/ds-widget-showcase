import { Component } from "@angular/core";
import { Goals } from "../app/components/goals";

@Component({
    selector: "app-remote-root",
    imports: [Goals],
    template: `
        <main class="remote-shell">
            <app-goals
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
