import { Component, input, output } from "@angular/core";
import type { ChatAttachment } from "@chat-service/chat-service";
import { DsChip } from "@design-system/forms";
import { formatBytes } from "../format-bytes";

@Component({
    selector: "wk-attachment-list",
    imports: [DsChip],
    templateUrl: "./wk-attachment-list.html",
    styleUrl: "./wk-attachment-list.scss",
    host: {
        class: "wk-attachment-list-host",
        "[attr.data-test]": "testId() ?? null",
    },
})
export class WkAttachmentList {
    readonly attachments = input.required<readonly ChatAttachment[]>();
    readonly removable = input<boolean>(false);
    readonly ariaLabel = input<string>("Attachments");
    readonly removeLabel = input<string>("Remove attachment");
    readonly testId = input<string | undefined>(undefined);

    readonly removed = output<string>();
    readonly previewed = output<ChatAttachment>();

    protected labelFor(attachment: ChatAttachment): string {
        return `${attachment.name} (${formatBytes(attachment.size)})`;
    }

    protected preview(attachment: ChatAttachment): void {
        this.previewed.emit(attachment);
    }

    protected remove(id: string): void {
        this.removed.emit(id);
    }
}
