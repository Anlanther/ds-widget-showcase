import { Injector, afterNextRender, signal } from "@angular/core";
import { DsTreeItem } from "./tree.types";

export interface DsTreeEditOptions {
    readonly renameNode: (id: string, label: string) => boolean;
    readonly focusAfterRender: (nodeId: string) => void;
    readonly renameInputId: (nodeId: string) => string;
    readonly document: () => Document;
    readonly injector: Injector;
}

export class DsTreeEditController {
    private readonly editingIdState = signal<string | null>(null);
    private readonly draftLabelState = signal("");

    readonly editingId = this.editingIdState.asReadonly();
    readonly draftLabel = this.draftLabelState.asReadonly();

    constructor(private readonly options: DsTreeEditOptions) {}

    begin(item: DsTreeItem): void {
        this.editingIdState.set(item.id);
        this.draftLabelState.set(item.label);
        const inputId = this.options.renameInputId(item.id);
        afterNextRender(
            () => {
                const input = this.options.document().getElementById(inputId);
                if (input instanceof HTMLInputElement) {
                    input.focus();
                    input.select();
                }
            },
            { injector: this.options.injector },
        );
    }

    setDraft(value: string): void {
        this.draftLabelState.set(value);
    }

    setEditingId(id: string | null): void {
        this.editingIdState.set(id);
    }

    commit(): void {
        const id = this.editingIdState();
        if (id === null) {
            return;
        }
        const label = this.draftLabelState().trim();
        this.editingIdState.set(null);
        this.draftLabelState.set("");
        if (label) {
            this.options.renameNode(id, label);
        }
    }

    cancel(event?: Event): void {
        event?.preventDefault();
        event?.stopPropagation();
        const id = this.editingIdState();
        this.editingIdState.set(null);
        this.draftLabelState.set("");
        if (id !== null) {
            this.options.focusAfterRender(id);
        }
    }
}
