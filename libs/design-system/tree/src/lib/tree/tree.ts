import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    DestroyRef,
    ElementRef,
    Injector,
    afterNextRender,
    computed,
    contentChild,
    inject,
    input,
    model,
    output,
    signal,
} from "@angular/core";
import { DsInput } from "@design-system/forms";
import { DsSize } from "@design-system/tokens";
import {
    DsButton,
    DsDragHandle,
    DsIcon,
    DsIconButton,
} from "@design-system/ui";
import { DsTreeDragController } from "./tree.drag";
import { DsTreeKeyboardController } from "./tree.keyboard";
import { DsTreeModelController } from "./tree.model";
import { DsTreeEnd, DsTreeStart } from "./tree.slots";
import {
    DsTreeCreateEvent,
    DsTreeDeleteEvent,
    DsTreeDropPosition,
    DsTreeItem,
    DsTreeItemFactory,
    DsTreeMoveEvent,
    DsTreeRenameEvent,
    DsTreeSlotContext,
    DsTreeToggleEvent,
} from "./tree.types";
import {
    DsTreeViewNode,
    buildTreeView,
    collectTreeIds,
    isTreeInteractiveTarget,
} from "./tree.utils";

let nextTreeId = 0;

@Component({
    selector: "ds-tree",
    imports: [
        NgTemplateOutlet,
        DsButton,
        DsDragHandle,
        DsIcon,
        DsIconButton,
        DsInput,
    ],
    templateUrl: "./tree.html",
    styleUrl: "./tree.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsTree {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly injector = inject(Injector);
    private readonly destroyRef = inject(DestroyRef);
    private readonly treeId = `ds-tree-${++nextTreeId}`;
    private readonly startDirective = contentChild(DsTreeStart);
    private readonly endDirective = contentChild(DsTreeEnd);
    private readonly focusedId = signal<string | null>(null);
    private readonly editingId = signal<string | null>(null);
    private readonly draftLabel = signal("");
    private nextItemId = 0;

    readonly nodes = model<readonly DsTreeItem[]>([]);
    readonly expandedIds = model<readonly string[]>([]);
    readonly selectedId = model<string | null>(null);
    readonly draggable = input<boolean>(true);
    readonly dropInside = input<boolean>(true);
    readonly creatable = input<boolean>(false);
    readonly editable = input<boolean>(false);
    readonly deletable = input<boolean>(false);
    readonly showStartItems = input<boolean>(true);
    readonly showEndItems = input<boolean>(true);
    readonly showAddRoot = input<boolean>(true);
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly size = input<DsSize | undefined>(undefined);
    readonly maxHeight = input<string | undefined>(undefined);
    readonly ariaLabel = input<string>("Tree");
    readonly emptyText = input<string>("No items");
    readonly addItemLabel = input<string>("Add item");
    readonly addChildLabel = input<string>("Add child");
    readonly renameLabel = input<string>("Rename");
    readonly deleteLabel = input<string>("Delete");
    readonly newItemLabel = input<string>("New item");
    readonly itemFactory = input<DsTreeItemFactory | undefined>(undefined);

    readonly nodeCreate = output<DsTreeCreateEvent>();
    readonly nodeRename = output<DsTreeRenameEvent>();
    readonly nodeDelete = output<DsTreeDeleteEvent>();
    readonly nodeMove = output<DsTreeMoveEvent>();
    readonly nodeSelect = output<DsTreeItem>();
    readonly nodeToggle = output<DsTreeToggleEvent>();

    protected readonly drag: DsTreeDragController;
    protected readonly keyboard: DsTreeKeyboardController;
    private readonly model: DsTreeModelController;

    private readonly expandedSet = computed(() => new Set(this.expandedIds()));

    protected readonly isDisabled = computed(() => this.disabled());

    protected readonly visibleNodes = computed(() =>
        buildTreeView(this.nodes(), this.expandedSet()),
    );

    protected readonly activeId = computed(() => {
        const visible = this.visibleNodes();
        const focused = this.focusedId();
        if (focused && visible.some((node) => node.id === focused)) {
            return focused;
        }
        const selected = this.selectedId();
        if (selected && visible.some((node) => node.id === selected)) {
            return selected;
        }
        return visible[0]?.id ?? null;
    });

    protected readonly startTemplate = computed(
        () => this.startDirective()?.template ?? null,
    );
    protected readonly endTemplate = computed(
        () => this.endDirective()?.template ?? null,
    );

    constructor() {
        this.drag = new DsTreeDragController({
            nodes: () => this.nodes(),
            dropInside: () => this.dropInside(),
            isDisabled: () => this.isDisabled(),
            isReadonly: () => this.readonly(),
            canDrag: (node) => this.canDrag(node),
            onDragStart: (nodeId) => this.focusedId.set(nodeId),
            onMove: (itemId, targetId, position) =>
                this.moveNode(itemId, targetId, position),
            findNode: (nodeId) =>
                this.visibleNodes().find((node) => node.id === nodeId),
            elementFromPoint: (x, y) =>
                this.host.nativeElement.ownerDocument.elementFromPoint(x, y),
        });
        this.keyboard = new DsTreeKeyboardController({
            nodes: () => this.nodes(),
            visibleNodes: () => this.visibleNodes(),
            dropInside: () => this.dropInside(),
            isDisabled: () => this.isDisabled(),
            canDrag: (node) => this.canDrag(node),
            canAddChild: (node) => this.canAddChild(node),
            canEdit: (node) => this.canEdit(node),
            canDelete: (node) => this.canDelete(node),
            focusNode: (nodeId) => this.focusNode(nodeId),
            focusNodeAfterRender: (nodeId) => this.focusAfterRender(nodeId),
            selectNode: (node) => this.selectNode(node),
            toggleExpanded: (node) => this.toggleExpanded(node),
            startEditing: (node) => this.beginEditing(node.item),
            addChild: (node) => this.addNode(node.id),
            deleteNode: (nodeId) => this.deleteNode(nodeId),
            expandId: (id) => this.expandId(id),
            moveNode: (itemId, targetId, position) =>
                this.moveNode(itemId, targetId, position),
        });
        this.model = new DsTreeModelController({
            nodes: () => this.nodes(),
            setNodes: (nodes) => this.nodes.set(nodes),
            expandedIds: () => this.expandedIds(),
            setExpandedIds: (ids) => this.expandedIds.set(ids),
            selectedId: () => this.selectedId(),
            setSelectedId: (id) => this.selectedId.set(id),
            editingId: () => this.editingId(),
            setEditingId: (id) => this.editingId.set(id),
            visibleNodes: () => this.visibleNodes(),
            isDisabled: () => this.isDisabled(),
            isReadonly: () => this.readonly(),
            isEditable: () => this.editable(),
            dropInside: () => this.dropInside(),
            createItem: (parentId) => this.createItem(parentId),
            expandId: (id) => this.expandId(id),
            beginEditing: (item) => this.beginEditing(item),
            focusNodeAfterRender: (nodeId) => this.focusAfterRender(nodeId),
            clearFocused: () => this.focusedId.set(null),
            onCreated: (event) => this.nodeCreate.emit(event),
            onRenamed: (event) => this.nodeRename.emit(event),
            onDeleted: (event) => this.nodeDelete.emit(event),
            onMoved: (event) => this.nodeMove.emit(event),
        });
        this.destroyRef.onDestroy(() => this.keyboard.destroy());
    }

    addNode(parentId: string | null = null): DsTreeItem | null {
        return this.model.addNode(parentId);
    }

    renameNode(id: string, label: string): boolean {
        return this.model.renameNode(id, label);
    }

    deleteNode(id: string): boolean {
        return this.model.deleteNode(id);
    }

    moveNode(
        itemId: string,
        targetId: string,
        position: DsTreeDropPosition,
    ): boolean {
        return this.model.moveNode(itemId, targetId, position);
    }

    protected nodeElementId(nodeId: string): string {
        return `${this.treeId}-node-${encodeURIComponent(nodeId)}`;
    }

    protected renameElementId(nodeId: string): string {
        return `${this.treeId}-rename-${encodeURIComponent(nodeId)}`;
    }

    protected tabIndex(node: DsTreeViewNode): number {
        return !this.isDisabled() && this.activeId() === node.id ? 0 : -1;
    }

    protected isNodeDisabled(node: DsTreeViewNode): boolean {
        return this.isDisabled() || Boolean(node.item.disabled);
    }

    protected isSelected(node: DsTreeViewNode): boolean {
        return this.selectedId() === node.id;
    }

    protected canDrag(node: DsTreeViewNode): boolean {
        return (
            this.draggable() &&
            !this.isDisabled() &&
            !this.readonly() &&
            !node.item.disabled &&
            node.item.draggable !== false &&
            this.editingId() !== node.id
        );
    }

    protected canAddChild(node: DsTreeViewNode): boolean {
        return (
            this.creatable() &&
            !this.isDisabled() &&
            !this.readonly() &&
            !node.item.disabled &&
            node.item.canAddChild !== false
        );
    }

    protected canEdit(node: DsTreeViewNode): boolean {
        return (
            this.editable() &&
            !this.isDisabled() &&
            !this.readonly() &&
            !node.item.disabled &&
            node.item.canEdit !== false
        );
    }

    protected canDelete(node: DsTreeViewNode): boolean {
        return (
            this.deletable() &&
            !this.isDisabled() &&
            !this.readonly() &&
            !node.item.disabled &&
            node.item.canDelete !== false
        );
    }

    protected showStart(node: DsTreeViewNode): boolean {
        return (
            this.startTemplate() !== null &&
            this.showStartItems() &&
            node.item.showStartItems !== false
        );
    }

    protected showEnd(node: DsTreeViewNode): boolean {
        return (
            this.endTemplate() !== null &&
            this.showEndItems() &&
            node.item.showEndItems !== false
        );
    }

    protected hasActions(node: DsTreeViewNode): boolean {
        return (
            this.canAddChild(node) || this.canEdit(node) || this.canDelete(node)
        );
    }

    protected showAddRootButton(): boolean {
        return (
            this.creatable() &&
            this.showAddRoot() &&
            !this.isDisabled() &&
            !this.readonly()
        );
    }

    protected addChildAriaLabel(node: DsTreeViewNode): string {
        return `${this.addChildLabel()}: ${node.item.label}`;
    }

    protected editAriaLabel(node: DsTreeViewNode): string {
        return `${this.renameLabel()}: ${node.item.label}`;
    }

    protected deleteAriaLabel(node: DsTreeViewNode): string {
        return `${this.deleteLabel()}: ${node.item.label}`;
    }

    protected renameInputAriaLabel(node: DsTreeViewNode): string {
        return `${this.renameLabel()}: ${node.item.label}`;
    }

    protected slotContext(node: DsTreeViewNode): DsTreeSlotContext {
        return {
            $implicit: node.item,
            item: node.item,
            level: node.level,
            expanded: node.isExpanded,
            hasChildren: node.hasChildren,
        };
    }

    protected isEditing(nodeId: string): boolean {
        return this.editingId() === nodeId;
    }

    protected onRowFocus(nodeId: string): void {
        if (this.focusedId() !== nodeId) {
            this.focusedId.set(nodeId);
        }
    }

    protected onRowClick(event: MouseEvent, node: DsTreeViewNode): void {
        if (this.isDisabled() || node.item.disabled) {
            return;
        }
        if (isTreeInteractiveTarget(event)) {
            return;
        }
        this.selectNode(node);
    }

    protected onToggleExpanded(event: MouseEvent, node: DsTreeViewNode): void {
        event.stopPropagation();
        if (this.isDisabled() || node.isLeaf) {
            return;
        }
        this.focusNode(node.id);
        this.toggleExpanded(node);
    }

    protected onAddChild(node: DsTreeViewNode): void {
        this.addNode(node.id);
    }

    protected onStartEdit(node: DsTreeViewNode): void {
        this.beginEditing(node.item);
    }

    protected onDelete(node: DsTreeViewNode): void {
        this.deleteNode(node.id);
    }

    protected onAddRoot(): void {
        this.addNode(null);
    }

    protected onRenameValue(value: string): void {
        this.draftLabel.set(value);
    }

    protected commitEditing(): void {
        const id = this.editingId();
        if (id === null) {
            return;
        }
        const label = this.draftLabel().trim();
        this.editingId.set(null);
        this.draftLabel.set("");
        if (label) {
            this.renameNode(id, label);
        }
    }

    protected cancelEditing(event?: Event): void {
        event?.preventDefault();
        event?.stopPropagation();
        const id = this.editingId();
        this.editingId.set(null);
        this.draftLabel.set("");
        if (id !== null) {
            this.focusAfterRender(id);
        }
    }

    private selectNode(node: DsTreeViewNode): void {
        this.selectedId.set(node.id);
        this.nodeSelect.emit(node.item);
        this.focusNode(node.id);
    }

    private toggleExpanded(node: DsTreeViewNode): void {
        const expanded = !node.isExpanded;
        const current = this.expandedIds();
        this.expandedIds.set(
            expanded
                ? [...current, node.id]
                : current.filter((id) => id !== node.id),
        );
        this.nodeToggle.emit({ item: node.item, expanded });
    }

    private expandId(id: string): void {
        if (this.expandedSet().has(id)) {
            return;
        }
        this.expandedIds.set([...this.expandedIds(), id]);
    }

    private beginEditing(item: DsTreeItem): void {
        this.focusedId.set(item.id);
        this.editingId.set(item.id);
        this.draftLabel.set(item.label);
        const inputId = this.renameElementId(item.id);
        afterNextRender(
            () => {
                const input =
                    this.host.nativeElement.ownerDocument.getElementById(
                        inputId,
                    );
                if (input instanceof HTMLInputElement) {
                    input.focus();
                    input.select();
                }
            },
            { injector: this.injector },
        );
    }

    private createItem(parentId: string | null): DsTreeItem {
        const factory = this.itemFactory();
        return factory ? factory(parentId) : this.createDefaultItem();
    }

    private createDefaultItem(): DsTreeItem {
        const existingIds = collectTreeIds(this.nodes());
        let id = `ds-tree-item-${++this.nextItemId}`;
        while (existingIds.has(id)) {
            id = `ds-tree-item-${++this.nextItemId}`;
        }
        return { id, label: this.newItemLabel() };
    }

    private focusNode(nodeId: string): void {
        this.focusedId.set(nodeId);
        const element = this.host.nativeElement.ownerDocument.getElementById(
            this.nodeElementId(nodeId),
        );
        element?.focus();
    }

    private focusAfterRender(nodeId: string): void {
        afterNextRender(() => this.focusNode(nodeId), {
            injector: this.injector,
        });
    }
}
