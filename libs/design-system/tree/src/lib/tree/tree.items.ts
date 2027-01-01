import { DsTreeItem, DsTreeItemFactory } from "./tree.types";
import { collectTreeIds } from "./utils/tree.utils";

export interface DsTreeItemsOptions {
    readonly nodes: () => readonly DsTreeItem[];
    readonly itemFactory: () => DsTreeItemFactory | undefined;
    readonly newItemLabel: () => string;
}

export class DsTreeItemsController {
    private nextItemId = 0;

    constructor(private readonly options: DsTreeItemsOptions) {}

    create(parentId: string | null): DsTreeItem {
        const factory = this.options.itemFactory();
        return factory ? factory(parentId) : this.createDefaultItem();
    }

    private createDefaultItem(): DsTreeItem {
        const existingIds = collectTreeIds(this.options.nodes());
        let id = `ds-tree-item-${++this.nextItemId}`;
        while (existingIds.has(id)) {
            id = `ds-tree-item-${++this.nextItemId}`;
        }
        return { id, label: this.options.newItemLabel() };
    }
}
