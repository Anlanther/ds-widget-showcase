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

/** Marks projected content as the message bubble avatar slot. */
@Directive({
    selector: "[dsMessageBubbleAvatar]",
})
export class DsMessageBubbleAvatar {}

/** Marks projected content as the message bubble action row. */
@Directive({
    selector: "[dsMessageBubbleActions]",
})
export class DsMessageBubbleActions {}

/** Chat message surface with role tone, alignment, status, and slots. */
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

    /** Message role that selects bubble tone and border radius. */
    readonly role = input<DsMessageRole>("assistant");
    /** Message alignment; auto aligns user to the end and other roles to the start. */
    readonly alignment = input<DsMessageAlignment>("auto");
    /** Message status; streaming sets aria-busy and interrupted or error use warning or danger. */
    readonly status = input<DsMessageStatus>("complete");
    /** Optional sender label in the header. */
    readonly label = input<string | undefined>(undefined);
    /** Optional subtle header metadata. */
    readonly meta = input<string | undefined>(undefined);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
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
