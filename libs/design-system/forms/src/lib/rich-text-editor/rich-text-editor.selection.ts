import { applyRichTextLink, findCurrentRichTextLink } from "./utils/link.utils";
import {
    restoreEditorSelection,
    saveEditorSelection,
    selectionInEditor,
} from "./utils/selection.utils";

export class RichTextEditorSelection {
    private savedRange: Range | null = null;
    private linkRange: Range | null = null;

    constructor(private readonly editor: () => HTMLElement | null) {}

    save(): void {
        const range = saveEditorSelection(this.editor());
        if (range) {
            this.savedRange = range;
        }
    }

    restore(): void {
        restoreEditorSelection(this.editor(), this.savedRange);
    }

    openLink(): string {
        if (selectionInEditor(this.editor())) {
            this.save();
        }
        this.linkRange = this.savedRange?.cloneRange() ?? null;
        const link = findCurrentRichTextLink();
        return link?.getAttribute("href") ?? "https://";
    }

    applyLink(url: string): void {
        this.savedRange = this.linkRange?.cloneRange() ?? null;
        this.restore();
        applyRichTextLink(url);
    }
}
