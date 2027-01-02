import { Component, computed, inject, input } from "@angular/core";
import type { WidgetMetadata } from "@shared-state/shared-state";
import { WidgetFrame } from "./widget-frame";
import { WidgetHeaderSlotService } from "./widget-header-slot";
import type { WidgetHeaderSlotKey } from "./widget-header-slot";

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
            [headerTemplate]="headerTemplate()"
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
    private readonly headerSlots = inject(WidgetHeaderSlotService);

    readonly metadata = input.required<WidgetMetadata>();
    readonly headerSlotKey = input<WidgetHeaderSlotKey | undefined>(undefined);

    protected readonly headerTemplate = computed(() => {
        const key = this.headerSlotKey();
        return key ? this.headerSlots.template(key) : undefined;
    });
}
