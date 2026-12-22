import { Component, DestroyRef, inject, input, output, signal } from "@angular/core";
import { timer } from "rxjs";
import type { Subscription } from "rxjs";
import { DsIconButton } from "@design-system/ui";
import type { WkMessageFeedback } from "../chat-models";

@Component({
    selector: "wk-message-actions",
    imports: [DsIconButton],
    templateUrl: "./wk-message-actions.html",
    styleUrl: "./wk-message-actions.scss",
    host: {
        class: "wk-message-actions",
        "[attr.data-test]": "testId() ?? null",
    },
})
export class WkMessageActions {
    private copiedTimer: Subscription | null = null;

    readonly messageId = input.required<string>();
    readonly content = input.required<string>();
    readonly feedback = input<WkMessageFeedback | undefined>(undefined);
    readonly copyLabel = input<string>("Copy message");
    readonly copiedLabel = input<string>("Copied");
    readonly thumbsUpLabel = input<string>("Good response");
    readonly thumbsDownLabel = input<string>("Bad response");
    readonly regenerateLabel = input<string>("Regenerate response");
    readonly showCopy = input<boolean>(true);
    readonly showFeedback = input<boolean>(true);
    readonly showRegenerate = input<boolean>(true);
    readonly testId = input<string | undefined>(undefined);

    readonly feedbackSelected = output<WkMessageFeedback>();
    readonly regenerateRequested = output<void>();
    readonly copied = output<void>();

    protected readonly copiedState = signal(false);

    constructor() {
        inject(DestroyRef).onDestroy(() => this.copiedTimer?.unsubscribe());
    }

    protected copy(): void {
        const clipboard = globalThis.navigator?.clipboard;
        if (!clipboard) {
            this.copied.emit();
            return;
        }
        void clipboard
            .writeText(this.content())
            .then(() => {
                this.markCopied();
                this.copied.emit();
            })
            .catch(() => undefined);
    }

    protected selectFeedback(feedback: WkMessageFeedback): void {
        this.feedbackSelected.emit(feedback);
    }

    protected regenerate(): void {
        this.regenerateRequested.emit();
    }

    private markCopied(): void {
        this.copiedTimer?.unsubscribe();
        this.copiedState.set(true);
        this.copiedTimer = timer(2000).subscribe(() => {
            this.copiedState.set(false);
        });
    }
}
