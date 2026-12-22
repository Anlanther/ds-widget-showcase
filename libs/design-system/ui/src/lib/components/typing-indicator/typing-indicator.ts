import { Component, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsTypingIndicatorVariant = "dots" | "caret";

@Component({
    selector: "ds-typing-indicator",
    templateUrl: "./typing-indicator.html",
    styleUrl: "./typing-indicator.scss",
    host: {
        role: "status",
        "[attr.aria-label]": "label()",
        "[attr.data-ds-density]": "size() ?? null",
        "[attr.data-variant]": "variant()",
    },
})
export class DsTypingIndicator {
    readonly variant = input<DsTypingIndicatorVariant>("dots");
    readonly label = input<string>("Assistant is typing");
    readonly size = input<DsSize | undefined>(undefined);
}
