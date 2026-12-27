import { TemplateRef } from "@angular/core";
import {
    DsTreeDropPosition,
    DsTreeSlotContext,
} from "../../tree.types";
import { DsTreeViewNode } from "../../tree.utils";

export interface DsTreeNodeView {
    readonly node: DsTreeViewNode;
    readonly selected: boolean;
    readonly disabled: boolean;
    readonly tabIndex: number;
    readonly canDrag: boolean;
    readonly canAddChild: boolean;
    readonly canEdit: boolean;
    readonly canDelete: boolean;
    readonly showStart: boolean;
    readonly showEnd: boolean;
    readonly editing: boolean;
    readonly draftLabel: string;
    readonly dragging: boolean;
    readonly dropPosition: DsTreeDropPosition | null;
}

export interface DsTreeNodeSlots {
    readonly start: TemplateRef<DsTreeSlotContext> | null;
    readonly end: TemplateRef<DsTreeSlotContext> | null;
}

export interface DsTreeNodeLabels {
    readonly addChild: string;
    readonly rename: string;
    readonly delete: string;
    readonly newItem: string;
}
