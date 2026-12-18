import { Component } from "@angular/core";
import { Showcase } from "../app/components/showcase";

@Component({
    selector: "app-remote-root",
    imports: [Showcase],
    template: `
        <main class="remote-shell">
            <app-showcase
                widgetId="preview"
                workspaceId="preview"
                title="Showcase Widget"
                subtitle="Standalone remote preview"
                icon="grid"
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
