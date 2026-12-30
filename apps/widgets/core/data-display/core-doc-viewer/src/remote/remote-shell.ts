import { Component } from "@angular/core";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetPreviewShell } from "@widget-frame/widget-frame";
import { CoreDocViewer } from "../app/core-doc-viewer";
import CORE_DOC_VIEWER_WIDGET_METADATA from "../app/constants/core-doc-viewer.metadata";

@Component({
    selector: "app-remote-root",
    imports: [WidgetPreviewShell, CoreDocViewer],
    template: `
        <main class="remote-shell">
            <app-widget-preview-shell [metadata]="metadata">
                <app-core-doc-viewer [host]="host" />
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
            height: 640px;
            margin: 0 auto;
        }
    `,
})
export class RemoteShell {
    protected readonly metadata = CORE_DOC_VIEWER_WIDGET_METADATA;
    protected readonly host: WidgetHostInputs = {
        widgetId: "preview",
        workspaceId: "preview",
        appId: "preview",
        onAction: () => undefined,
    };
}
