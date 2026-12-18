import { Component } from "@angular/core";
import { SettingsWidget } from "../app/components/settings-widget";

@Component({
    selector: "app-remote-root",
    imports: [SettingsWidget],
    template: `
        <main class="remote-shell">
            <app-settings-widget
                widgetId="preview"
                workspaceId="preview"
                title="Settings Widget"
                subtitle="Standalone remote preview"
                icon="sliders"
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
export class RemoteShell {}
