import { Component, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsTypingIndicatorVariant = "dots" | "caret";

/** Accessible inline typing or streaming status indicator. */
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
    /** Indicator variant; caret is used inline while text is streaming. */
    readonly variant = input<DsTypingIndicatorVariant>("dots");
    /** Accessible label exposed as aria-label; default Assistant is typing. */
    readonly label = input<string>("Assistant is typing");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
}
