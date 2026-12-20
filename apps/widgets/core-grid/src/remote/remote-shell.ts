import { Component } from "@angular/core";
import { CoreGrid } from "../app/core-grid";
import CORE_GRID_WIDGET_METADATA from "../app/constants/core-grid.metadata";

@Component({
    selector: "app-remote-root",
    imports: [CoreGrid],
    template: `
        <main class="remote-shell">
            <app-core-grid
                widgetId="preview"
                workspaceId="preview"
                appId="preview"
                title="Core Grid Widget"
                subtitle="Standalone remote preview"
                icon="grid"
                [tags]="metadata.tags"
                [cols]="metadata.defaultCols"
                [rows]="metadata.defaultRows"
            />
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
    protected readonly metadata = CORE_GRID_WIDGET_METADATA;
}
