import { Component } from "@angular/core";
import { ReceiveMessage } from "../app/components/receive-message";
import RECEIVE_MESSAGE_WIDGET_METADATA from "../app/constants/receive-message.metadata";

@Component({
    selector: "app-remote-root",
    imports: [ReceiveMessage],
    template: `
        <main class="remote-shell">
            <app-receive-message
                widgetId="preview"
                workspaceId="preview"
                appId="preview"
                title="Receive Message Widget"
                subtitle="Standalone remote preview"
                icon="inbox"
                [tags]="metadata.tags"
                [cols]="metadata.defaultCols"
                [rows]="metadata.defaultRows"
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
export class RemoteShell {
    protected readonly metadata = RECEIVE_MESSAGE_WIDGET_METADATA;
}
