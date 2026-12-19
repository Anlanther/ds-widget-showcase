import { Component } from "@angular/core";
import { MessageLogger } from "../app/components/message-logger";

@Component({
    selector: "app-remote-root",
    imports: [MessageLogger],
    template: `
        <main class="remote-shell">
            <app-message-logger
                widgetId="preview"
                workspaceId="preview"
                appId="preview"
                title="Message Logger Widget"
                subtitle="Standalone remote preview"
                icon="activity"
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
