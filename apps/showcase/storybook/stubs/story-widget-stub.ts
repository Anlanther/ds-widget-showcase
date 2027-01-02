import { Component, input } from "@angular/core";
import type { WidgetHostInputs } from "@shared-state/shared-state";

/**
 * Story-only stand-in for a loaded widget remote.
 * Accepts the content-only `host` input so `RemoteWidget` can render it
 * through `NgComponentOutlet` without Module Federation.
 */
@Component({
    selector: "sb-story-widget-stub",
    template: `
        <div
            data-test="story-widget-stub"
            style="padding: var(--ds-space-4); font: var(--ds-font-body-md);"
        >
            <strong>Story widget remote</strong>
            <p>widget: {{ host().widgetId }}</p>
            <p>workspace: {{ host().workspaceId }}</p>
            <p>read only: {{ host().readOnly ? "yes" : "no" }}</p>
        </div>
    `,
})
export class StoryWidgetStub {
    readonly host = input.required<WidgetHostInputs>();
}
