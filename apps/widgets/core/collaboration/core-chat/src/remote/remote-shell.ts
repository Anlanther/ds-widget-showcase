import { Component } from "@angular/core";
import { WidgetPreviewShell } from "@widget-frame/widget-frame";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { CoreChat } from "../app/core-chat";
import CORE_CHAT_WIDGET_METADATA from "../app/constants/core-chat.metadata";

@Component({
    selector: "app-remote-root",
    imports: [WidgetPreviewShell, CoreChat],
    template: `
        <main class="remote-shell">
            <app-widget-preview-shell [metadata]="metadata">
                <app-core-chat [host]="host" />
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
        onAction: () => undefined,
    };
}
