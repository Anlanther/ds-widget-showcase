import { findCheckboxTreeTypeaheadMatch } from "./utils/checkbox-tree-keyboard.utils";
import type { DsCheckboxTreeNodeView } from "./utils/checkbox-tree.utils";

/**
 * DOM focus and typeahead helper for a single checkbox tree instance.
 */
export class CheckboxTreeFocusController {
    private typeaheadBuffer = "";
    private typeaheadTimer: ReturnType<typeof setTimeout> | null = null;

    constructor(
        private readonly host: HTMLElement,
        private readonly nodeElementId: (nodeId: string) => string,
        private readonly setActiveNode: (nodeId: string) => void,
    ) {}

    focus(node: DsCheckboxTreeNodeView): void {
        this.setActiveNode(node.id);
        const element = this.host.ownerDocument.getElementById(
            this.nodeElementId(node.id),
        );
        element?.focus();
    }

    typeahead(
        character: string,
        visible: readonly DsCheckboxTreeNodeView[],
        currentIndex: number,
    ): void {
        this.typeaheadBuffer += character.toLowerCase();
        this.clearTypeaheadTimer();
        this.typeaheadTimer = setTimeout(() => {
            this.typeaheadBuffer = "";
            this.typeaheadTimer = null;
        }, 500);

        const match = findCheckboxTreeTypeaheadMatch(
            visible,
            currentIndex,
            this.typeaheadBuffer,
        );
        if (match) {
            this.focus(match);
        }
    }

    dispose(): void {
        this.clearTypeaheadTimer();
    }

    private clearTypeaheadTimer(): void {
        if (this.typeaheadTimer !== null) {
            clearTimeout(this.typeaheadTimer);
            this.typeaheadTimer = null;
        }
    }
}
