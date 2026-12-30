import { Component, input, output } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsButton } from "@design-system/ui";

@Component({
    selector: "ds-rich-text-footer",
    imports: [DsButton],
    templateUrl: "./rich-text-footer.html",
    styleUrl: "./rich-text-footer.scss",
})
export class DsRichTextFooter {
    readonly wordCount = input.required<number>();
    readonly charCount = input.required<number>();
    readonly showCounts = input<boolean>(true);
    readonly showSource = input<boolean>(false);
    readonly sourceVisible = input<boolean>(false);
    readonly currentHtml = input.required<string>();
    readonly size = input<DsSize | undefined>(undefined);

    readonly toggleSource = output<void>();
}
