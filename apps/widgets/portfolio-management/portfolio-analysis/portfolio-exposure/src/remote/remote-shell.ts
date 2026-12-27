import { Component } from "@angular/core";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { PortfolioExposure } from "../app/portfolio-exposure";
import PORTFOLIO_EXPOSURE_WIDGET_METADATA from "../app/constants/portfolio-exposure.metadata";

@Component({
    selector: "app-remote-root",
    imports: [PortfolioExposure],
    template: `
        <main class="remote-shell">
            <app-portfolio-exposure [host]="host" />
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
    protected readonly metadata = PORTFOLIO_EXPOSURE_WIDGET_METADATA;
    protected readonly host: WidgetHostInputs = {
        widgetId: "preview",
        workspaceId: "preview",
        appId: "preview",
        title: "Portfolio Exposure Widget",
        subtitle: "Standalone remote preview",
        icon: "layers",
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
