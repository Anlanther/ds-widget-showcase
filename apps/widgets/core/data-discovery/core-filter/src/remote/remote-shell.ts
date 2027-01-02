import { Component } from "@angular/core";
import { WidgetPreviewShell } from "@widget-frame/widget-frame";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { CoreFilter } from "../app/core-filter";
import CORE_FILTER_METADATA from "../app/constants/core-filter.metadata";

@Component({
    selector: "app-remote-root",
    imports: [WidgetPreviewShell, CoreFilter],
    template: `
        <main class="remote-shell">
            <app-widget-preview-shell
                [metadata]="metadata"
                [headerSlotKey]="headerSlotKey"
            >
                <app-core-filter [host]="host" />
            </app-widget-preview-shell>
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
            height: 640px;
        }
    `,
})
export class RemoteShell {
    protected readonly metadata = CORE_FILTER_METADATA;
    protected readonly host: WidgetHostInputs = {
        widgetId: "preview",
        workspaceId: "preview",
        appId: "preview",
        onAction: () => undefined,
    };
    protected readonly headerSlotKey = {
        appId: this.host.appId,
        workspaceId: this.host.workspaceId,
        widgetId: this.host.widgetId,
    };
}
