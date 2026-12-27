import { Component, input } from "@angular/core";
import type { WidgetMetadata } from "@shared-state/shared-state";
import { WidgetFrame } from "./widget-frame";

@Component({
    selector: "app-widget-preview-shell",
    imports: [WidgetFrame],
    template: `
        <app-widget-frame
            data-test="wframe-root"
            variant="preview"
            [title]="metadata().name"
            [subtitle]="metadata().description"
            [icon]="metadata().icon"
            [iconTone]="metadata().iconTone"
            [tags]="metadata().tags"
        >
            <ng-content />
        </app-widget-frame>
    `,
    styles: `
        :host {
            display: block;
            width: 100%;
            height: 100%;
            min-width: 0;
            min-height: 0;
        }
    `,
})
export class WidgetPreviewShell {
    readonly metadata = input.required<WidgetMetadata>();
}
