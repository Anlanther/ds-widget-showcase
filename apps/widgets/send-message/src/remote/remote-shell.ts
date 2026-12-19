import { Component } from "@angular/core";
import { SendMessage } from "../app/components/send-message";

@Component({
    selector: "app-remote-root",
    imports: [SendMessage],
    template: `
        <main class="remote-shell">
            <app-send-message
                widgetId="preview"
                workspaceId="preview"
                appId="preview"
                title="Send Message Widget"
                subtitle="Standalone remote preview"
                icon="mail"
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
