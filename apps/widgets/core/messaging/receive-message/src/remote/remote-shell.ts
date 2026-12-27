import { Component } from "@angular/core";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { ReceiveMessage } from "../app/receive-message";
import RECEIVE_MESSAGE_WIDGET_METADATA from "../app/constants/receive-message.metadata";

@Component({
    selector: "app-remote-root",
    imports: [ReceiveMessage],
    template: `
        <main class="remote-shell">
            <app-receive-message [host]="host" />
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
    protected readonly host: WidgetHostInputs = {
        widgetId: "preview",
        workspaceId: "preview",
        appId: "preview",
        title: "Receive Message Widget",
        subtitle: "Standalone remote preview",
        icon: "inbox",
        iconTone: "primary",
        badgeVariant: "neutral",
        tags: this.metadata.tags,
        cols: this.metadata.defaultCols,
        rows: this.metadata.defaultRows,
        manageable: false,
        collapsible: false,
        collapsed: false,
        hideHeader: this.metadata.frame?.hideHeader ?? false,
        transparentBackground:
            this.metadata.frame?.transparentBackground ?? false,
        onAction: () => undefined,
    };
}
