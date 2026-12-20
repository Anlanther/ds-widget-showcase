export interface DsTreeItem {
    readonly id: string;
    readonly label: string;
    readonly children?: readonly DsTreeItem[];
    readonly icon?: string;
    readonly disabled?: boolean;
    readonly draggable?: boolean;
    readonly showStartItems?: boolean;
    readonly showEndItems?: boolean;
    readonly canAddChild?: boolean;
    readonly canEdit?: boolean;
    readonly canDelete?: boolean;
}

export type DsTreeItemFactory = (parentId: string | null) => DsTreeItem;

export type DsTreeDropPosition = "before" | "after" | "inside";

export interface DsTreeCreateEvent {
    readonly item: DsTreeItem;
    readonly parentId: string | null;
    readonly items: readonly DsTreeItem[];
}

export interface DsTreeRenameEvent {
    readonly item: DsTreeItem;
    readonly label: string;
    readonly previousLabel: string;
    readonly items: readonly DsTreeItem[];
}

export interface DsTreeDeleteEvent {
    readonly item: DsTreeItem;
    readonly parentId: string | null;
    readonly items: readonly DsTreeItem[];
}

export interface DsTreeMoveEvent {
    readonly item: DsTreeItem;
    readonly itemId: string;
    readonly targetId: string;
    readonly position: DsTreeDropPosition;
    readonly items: readonly DsTreeItem[];
}

export interface DsTreeToggleEvent {
    readonly item: DsTreeItem;
    readonly expanded: boolean;
}

export interface DsTreeSlotContext {
    readonly $implicit: DsTreeItem;
    readonly item: DsTreeItem;
    readonly level: number;
    readonly expanded: boolean;
    readonly hasChildren: boolean;
}
