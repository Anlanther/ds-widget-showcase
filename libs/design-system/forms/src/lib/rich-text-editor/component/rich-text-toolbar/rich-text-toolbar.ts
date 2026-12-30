import { Component, computed, input, output } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIconButton } from "@design-system/ui";
import type { DsRichTextCommand } from "../../rich-text-editor.types";

@Component({
    selector: "ds-rich-text-toolbar",
    imports: [DsIconButton],
    templateUrl: "./rich-text-toolbar.html",
    styleUrl: "./rich-text-toolbar.scss",
})
export class DsRichTextToolbar {
    readonly commands = input.required<readonly DsRichTextCommand[]>();
    readonly activeCommands = input.required<ReadonlySet<string>>();
    readonly blockTag = input.required<string>();
    readonly size = input<DsSize | undefined>(undefined);
    readonly disabled = input<boolean>(false);
    readonly linkPopoverOpen = input<boolean>(false);
    readonly editorId = input.required<string>();

    readonly command = output<DsRichTextCommand>();
    readonly blockChange = output<string>();

    private readonly commandSet = computed(() => new Set(this.commands()));

    protected hasCommand(command: DsRichTextCommand): boolean {
        return this.commandSet().has(command);
    }

    protected isPressed(command: DsRichTextCommand): boolean {
        return this.activeCommands().has(command);
    }

    protected runCommand(command: DsRichTextCommand): void {
        this.command.emit(command);
    }

    protected onBlockChange(event: Event): void {
        this.blockChange.emit((event.target as HTMLSelectElement).value);
    }
}
