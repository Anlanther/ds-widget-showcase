import { Component } from "@angular/core";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { SecuritySearch } from "../app/security-search";
import SECURITY_SEARCH_WIDGET_METADATA from "../app/constants/security-search.metadata";

@Component({
    selector: "app-remote-root",
    imports: [SecuritySearch],
    template: `
        <main class="remote-shell">
            <app-security-search [host]="host" />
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
    protected readonly metadata = SECURITY_SEARCH_WIDGET_METADATA;
    protected readonly host: WidgetHostInputs = {
        widgetId: "preview",
        workspaceId: "preview",
        appId: "preview",
        title: "Security Search Widget",
        subtitle: "Standalone remote preview",
        icon: "search",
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
