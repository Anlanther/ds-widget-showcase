import { Component } from "@angular/core";
import { SurfaceLabWidget } from "../app/components/surface-lab-widget";

@Component({
    selector: "app-remote-root",
    imports: [SurfaceLabWidget],
    template: `
        <main class="remote-shell">
            <app-surface-lab-widget
                widgetId="preview"
                workspaceId="preview"
                title="Surface Lab Widget"
                subtitle="Standalone remote preview"
                icon="layers"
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
