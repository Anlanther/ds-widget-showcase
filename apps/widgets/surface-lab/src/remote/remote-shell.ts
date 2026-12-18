import { Component } from "@angular/core";
import { SurfaceLab } from "../app/components/surface-lab";

@Component({
    selector: "app-remote-root",
    imports: [SurfaceLab],
    template: `
        <main class="remote-shell">
            <app-surface-lab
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
