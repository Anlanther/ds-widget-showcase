import { Component } from "@angular/core";
import { TokenPreviewWidget } from "../app/components/token-preview-widget";

@Component({
    selector: "app-remote-root",
    imports: [TokenPreviewWidget],
    template: `
        <main class="remote-shell">
            <app-token-preview-widget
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
