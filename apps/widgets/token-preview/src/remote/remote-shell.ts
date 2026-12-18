import { Component } from "@angular/core";
import { TokenPreview } from "../app/components/token-preview";

@Component({
    selector: "app-remote-root",
    imports: [TokenPreview],
    template: `
        <main class="remote-shell">
            <app-token-preview
                widgetId="preview"
                workspaceId="preview"
                title="Token Preview Widget"
                subtitle="Standalone remote preview"
                icon="palette"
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
