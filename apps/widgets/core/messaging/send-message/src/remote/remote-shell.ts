import { Component } from "@angular/core";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { SendMessage } from "../app/send-message";
import SEND_MESSAGE_WIDGET_METADATA from "../app/constants/send-message.metadata";

@Component({
    selector: "app-remote-root",
    imports: [SendMessage],
    template: `
        <main class="remote-shell">
            <app-send-message [host]="host" />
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
    protected readonly metadata = SEND_MESSAGE_WIDGET_METADATA;
    protected readonly host: WidgetHostInputs = {
        widgetId: "preview",
        workspaceId: "preview",
        appId: "preview",
        title: "Send Message Widget",
        subtitle: "Standalone remote preview",
        icon: "mail",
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
