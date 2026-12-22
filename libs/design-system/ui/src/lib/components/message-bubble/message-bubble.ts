import {
    Component,
    Directive,
    computed,
    contentChild,
    input,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsMessageRole = "user" | "assistant" | "system" | "tool";
export type DsMessageAlignment = "auto" | "start" | "end";
export type DsMessageStatus =
    | "complete"
    | "streaming"
    | "interrupted"
    | "error";

@Directive({
    selector: "[dsMessageBubbleAvatar]",
})
export class DsMessageBubbleAvatar {}

@Directive({
    selector: "[dsMessageBubbleActions]",
})
export class DsMessageBubbleActions {}

@Component({
    selector: "ds-message-bubble",
    templateUrl: "./message-bubble.html",
    styleUrl: "./message-bubble.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[attr.data-role]": "role()",
        "[attr.data-align]": "resolvedAlignment()",
        "[attr.data-status]": "status()",
        "[attr.aria-busy]": "status() === 'streaming' ? 'true' : null",
    },
})
export class DsMessageBubble {
    private readonly avatar = contentChild(DsMessageBubbleAvatar);
    private readonly actions = contentChild(DsMessageBubbleActions);

    readonly role = input<DsMessageRole>("assistant");
    readonly alignment = input<DsMessageAlignment>("auto");
    readonly status = input<DsMessageStatus>("complete");
    readonly label = input<string | undefined>(undefined);
    readonly meta = input<string | undefined>(undefined);
    readonly size = input<DsSize | undefined>(undefined);

    protected readonly hasAvatar = computed(() => Boolean(this.avatar()));
    protected readonly hasActions = computed(() => Boolean(this.actions()));
    protected readonly resolvedAlignment = computed<"start" | "end">(() => {
        const alignment = this.alignment();
        if (alignment !== "auto") {
            return alignment;
        }
        return this.role() === "user" ? "end" : "start";
    });
}
