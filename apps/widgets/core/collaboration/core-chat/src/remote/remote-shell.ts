import { Component } from "@angular/core";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { CoreChat } from "../app/core-chat";
import CORE_CHAT_WIDGET_METADATA from "../app/constants/core-chat.metadata";

@Component({
    selector: "app-remote-root",
    imports: [CoreChat],
    template: `
        <main class="remote-shell">
            <app-core-chat [host]="host" />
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
            max-width: 1040px;
            height: 720px;
            margin: 0 auto;
        }
    `,
})
export class RemoteShell {
    protected readonly metadata = CORE_CHAT_WIDGET_METADATA;
    protected readonly host: WidgetHostInputs = {
        widgetId: "preview",
        workspaceId: "preview",
        appId: "preview",
        title: "Core Chat Widget",
        subtitle: "Standalone remote preview",
        icon: "sparkles",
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
