import { NgTemplateOutlet } from "@angular/common";
import { Component, TemplateRef, input } from "@angular/core";

@Component({
    selector: "ds-hover-card-panel",
    imports: [NgTemplateOutlet],
    templateUrl: "./hover-card-panel.html",
    styleUrl: "./hover-card-panel.scss",
    host: {
        "[attr.id]": "panelId()",
        "[attr.role]": "role()",
        "[attr.aria-label]": "label()",
        "[style.--ds-hover-card-width]": "width() ?? null",
        "[style.--ds-hover-card-max-height]": "maxHeight() ?? null",
    },
})
export class DsHoverCardPanel {
    readonly template = input.required<TemplateRef<unknown>>();
    readonly context = input<unknown>(undefined);
    readonly panelId = input.required<string>();
    readonly label = input<string>("Preview");
    readonly role = input<"dialog" | "tooltip">("dialog");
    readonly width = input<string | undefined>(undefined);
    readonly maxHeight = input<string | undefined>(undefined);
}
