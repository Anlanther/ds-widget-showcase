import { Component } from "@angular/core";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { CoreFilter } from "../app/core-filter";
import CORE_FILTER_METADATA from "../app/constants/core-filter.metadata";

@Component({
    selector: "app-remote-root",
    imports: [CoreFilter],
    template: `
        <main class="remote-shell">
            <app-core-filter [host]="host" />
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
    protected readonly metadata = CORE_FILTER_METADATA;
    protected readonly host: WidgetHostInputs = {
        widgetId: "preview",
        workspaceId: "preview",
        appId: "preview",
        title: "Core Filter",
        subtitle: "Standalone remote preview",
        icon: "sliders",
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
