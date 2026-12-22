import { Component, computed, input, output } from "@angular/core";
import { DsButton } from "@design-system/ui";

@Component({
    selector: "wk-scroll-to-bottom",
    imports: [DsButton],
    templateUrl: "./wk-scroll-to-bottom.html",
    styleUrl: "./wk-scroll-to-bottom.scss",
    host: {
        class: "wk-scroll-to-bottom-host",
        "[attr.data-test]": "testId() ?? null",
    },
})
export class WkScrollToBottom {
    readonly label = input<string>("Jump to latest");
    readonly unread = input<number>(0);
    readonly testId = input<string | undefined>(undefined);

    readonly jumped = output<void>();

    protected readonly text = computed(() => {
        const unread = this.unread();
        return unread > 0 ? `${this.label()} (${unread} new)` : this.label();
    });

    protected jump(): void {
        this.jumped.emit();
    }
}
