import { Component } from "@angular/core";
import { WidgetPreviewShell } from "@widget-frame/widget-frame";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { PortfolioExposure } from "../app/portfolio-exposure";
import PORTFOLIO_EXPOSURE_WIDGET_METADATA from "../app/constants/portfolio-exposure.metadata";

@Component({
    selector: "app-remote-root",
    imports: [WidgetPreviewShell, PortfolioExposure],
    template: `
        <main class="remote-shell">
            <app-widget-preview-shell [metadata]="metadata">
                <app-portfolio-exposure [host]="host" />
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
    protected readonly metadata = PORTFOLIO_EXPOSURE_WIDGET_METADATA;
    protected readonly host: WidgetHostInputs = {
        widgetId: "preview",
        workspaceId: "preview",
        appId: "preview",
        onAction: () => undefined,
    };
}
