import { Component } from "@angular/core";
import { MessageLogger } from "../app/components/message-logger";
import MESSAGE_LOGGER_WIDGET_METADATA from "../app/constants/message-logger.metadata";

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
    protected readonly metadata = MESSAGE_LOGGER_WIDGET_METADATA;
}
