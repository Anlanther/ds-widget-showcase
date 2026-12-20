import { Component } from "@angular/core";
import { ShowcaseConsole } from "../app/components/showcase-console";
import SHOWCASE_CONSOLE_WIDGET_METADATA from "../app/constants/showcase-console.metadata";

@Component({
    selector: "app-remote-root",
    imports: [ShowcaseConsole],
    template: `
        <main class="remote-shell">
            <app-showcase-console
                widgetId="preview"
                workspaceId="preview"
                appId="preview"
                title="Showcase Console Widget"
                subtitle="Standalone remote preview"
                icon="code"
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
    protected readonly metadata = SHOWCASE_CONSOLE_WIDGET_METADATA;
}
