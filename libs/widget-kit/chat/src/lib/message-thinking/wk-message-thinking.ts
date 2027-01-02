import { Component, computed, effect, input, model } from "@angular/core";
import { DsExpansionPanel } from "@design-system/disclosure";
import { WkMarkdown } from "../markdown/wk-markdown";

@Component({
    selector: "wk-message-thinking",
    imports: [DsExpansionPanel, WkMarkdown],
    templateUrl: "./wk-message-thinking.html",
    styleUrl: "./wk-message-thinking.scss",
    host: {
        class: "wk-message-thinking-host",
        "[attr.data-test]": "testId() ?? null",
    },
})
export class WkMessageThinking {
    readonly thinking = input.required<string>();
    readonly streaming = input<boolean>(false);
    readonly label = input<string>("Thinking");
    readonly testId = input<string | undefined>(undefined);
    readonly expanded = model<boolean>(false);

    private streamingInitialized = false;

    protected readonly hasThinking = computed(
        () => this.thinking().trim().length > 0,
    );

    constructor() {
        effect(() => {
            const streaming = this.streaming();
            if (!this.streamingInitialized) {
                this.streamingInitialized = true;
                if (streaming) {
                    this.expanded.set(true);
                }
                return;
            }
            this.expanded.set(streaming);
        });
    }

    protected onExpandedChange(expanded: boolean): void {
        this.expanded.set(expanded);
    }
}
