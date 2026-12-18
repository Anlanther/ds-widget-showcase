import { Component } from "@angular/core";
import { Controls } from "../app/components/controls";

@Component({
    selector: "app-remote-root",
    imports: [Controls],
    template: `
        <main class="remote-shell">
            <app-controls
                widgetId="preview"
                workspaceId="preview"
                title="Controls Widget"
                subtitle="Standalone remote preview"
                icon="bell"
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
