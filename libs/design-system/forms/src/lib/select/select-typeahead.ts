import type { DsSelectOption } from "./select.types";
import { typeaheadMatchIndex } from "./utils/select.utils";

const TYPEAHEAD_RESET_MS = 500;

export class DsSelectTypeahead {
    private buffer = "";
    private timer: ReturnType<typeof setTimeout> | null = null;

    match(
        options: readonly DsSelectOption[],
        character: string,
        activeIndex: number,
    ): number {
        this.buffer += character.toLowerCase();
        this.resetTimer();
        const index = typeaheadMatchIndex(options, this.buffer, activeIndex);
        return index >= 0 ? index : activeIndex;
    }

    destroy(): void {
        if (this.timer !== null) {
            clearTimeout(this.timer);
            this.timer = null;
        }
        this.buffer = "";
    }

    private resetTimer(): void {
        if (this.timer !== null) {
            clearTimeout(this.timer);
        }
        this.timer = setTimeout(() => {
            this.buffer = "";
            this.timer = null;
        }, TYPEAHEAD_RESET_MS);
    }
}
