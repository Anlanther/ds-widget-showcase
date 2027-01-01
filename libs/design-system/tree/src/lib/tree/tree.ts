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
import { DsSize } from "@design-system/tokens";
import { DsTreeList } from "./components/tree-list/tree-list";
import {
    DsTreeNodeLabels,
    DsTreeNodeSlots,
} from "./components/tree-node/tree-node.types";
import { DsTreeDragController } from "./tree.drag";
import { DsTreeEditController } from "./tree.edit";
import { DsTreeItemsController } from "./tree.items";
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
    DsTreeToggleEvent,
} from "./tree.types";
import {
    DsTreeViewNode,
    treeNodeElementId,
    treeRenameElementId,
} from "./utils/tree.utils";
import { DsTreeViewController } from "./tree.view";

let nextTreeId = 0;

/** Configurable hierarchical tree with drag and drop, CRUD editing, and node slots. */
@Component({
    selector: "ds-tree",
    imports: [DsTreeList],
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
    protected readonly treeId = `ds-tree-${++nextTreeId}`;
    private readonly startDirective = contentChild(DsTreeStart);
    private readonly endDirective = contentChild(DsTreeEnd);
    private readonly focusedId = signal<string | null>(null);

    /** Tree node items; updated by CRUD operations and drag and drop; supports two-way binding. */
    readonly nodes = model<readonly DsTreeItem[]>([]);
    /** Expanded node ids; supports two-way binding. */
    readonly expandedIds = model<readonly string[]>([]);
    /** Selected node id; supports two-way binding. */
    readonly selectedId = model<string | null>(null);
    /** Enables drag-and-drop and keyboard moves. */
    readonly draggable = input<boolean>(true);
    /** Allows dropping a node inside another to reparent it. */
    readonly dropInside = input<boolean>(true);
    /** Shows add child and root add actions. */
    readonly creatable = input<boolean>(false);
    /** Shows rename actions and the inline rename input. */
    readonly editable = input<boolean>(false);
    /** Shows delete actions. */
    readonly deletable = input<boolean>(false);
    /** Tree toggle for the left-aligned start slot. */
    readonly showStartItems = input<boolean>(true);
    /** Tree toggle for the right-aligned end slot. */
    readonly showEndItems = input<boolean>(true);
    /** Shows the footer add root action when creatable. */
    readonly showAddRoot = input<boolean>(true);
    /** Disables interaction and keyboard focus and dims the tree. */
    readonly disabled = input<boolean>(false);
    /** Blocks CRUD, drag, and keyboard editing while keeping navigation. */
    readonly readonly = input<boolean>(false);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Maximum height of the scrollable tree panel. */
    readonly maxHeight = input<string | undefined>(undefined);
    /** Accessible name for the tree list; default Tree. */
    readonly ariaLabel = input<string>("Tree");
    /** Empty state text; default No items. */
    readonly emptyText = input<string>("No items");
    /** Root add button text. */
    readonly addItemLabel = input<string>("Add item");
    /** Accessible label prefix for add actions. */
    readonly addChildLabel = input<string>("Add child");
    /** Label prefix for rename actions and the rename input. */
    readonly renameLabel = input<string>("Rename");
    /** Accessible label prefix for delete actions. */
    readonly deleteLabel = input<string>("Delete");
    /** Created node label and rename input placeholder. */
    readonly newItemLabel = input<string>("New item");
    /** Factory that creates new tree items for a parent id or null for a root. */
    readonly itemFactory = input<DsTreeItemFactory | undefined>(undefined);

    readonly nodeCreate = output<DsTreeCreateEvent>();
    readonly nodeRename = output<DsTreeRenameEvent>();
    readonly nodeDelete = output<DsTreeDeleteEvent>();
    readonly nodeMove = output<DsTreeMoveEvent>();
    readonly nodeSelect = output<DsTreeItem>();
    readonly nodeToggle = output<DsTreeToggleEvent>();

    protected readonly drag: DsTreeDragController;
    protected readonly keyboard: DsTreeKeyboardController;
    protected readonly view: DsTreeViewController;
    private readonly edit: DsTreeEditController;
    private readonly items: DsTreeItemsController;
    private readonly model: DsTreeModelController;

    protected readonly slots = computed<DsTreeNodeSlots>(() => ({
        start: this.startDirective()?.template ?? null,
        end: this.endDirective()?.template ?? null,
    }));

    protected readonly labels = computed<DsTreeNodeLabels>(() => ({
        addChild: this.addChildLabel(),
        rename: this.renameLabel(),
        delete: this.deleteLabel(),
        newItem: this.newItemLabel(),
    }));

    constructor() {
        this.edit = new DsTreeEditController({
            renameNode: (id, label) => this.renameNode(id, label),
            focusAfterRender: (nodeId) => this.focusAfterRender(nodeId),
            renameInputId: (nodeId) => treeRenameElementId(this.treeId, nodeId),
            document: () => this.host.nativeElement.ownerDocument,
            injector: this.injector,
        });
        this.items = new DsTreeItemsController({
            nodes: () => this.nodes(),
            itemFactory: () => this.itemFactory(),
            newItemLabel: () => this.newItemLabel(),
        });
        this.view = new DsTreeViewController({
            nodes: () => this.nodes(),
            expandedIds: () => this.expandedIds(),
            selectedId: () => this.selectedId(),
            focusedId: () => this.focusedId(),
            editingId: () => this.edit.editingId(),
            draftLabel: () => this.edit.draftLabel(),
            disabled: () => this.disabled(),
            readonly: () => this.readonly(),
            draggable: () => this.draggable(),
            creatable: () => this.creatable(),
            editable: () => this.editable(),
            deletable: () => this.deletable(),
            showStartItems: () => this.showStartItems(),
            showEndItems: () => this.showEndItems(),
            showAddRoot: () => this.showAddRoot(),
            hasStartSlot: () => this.slots().start !== null,
            hasEndSlot: () => this.slots().end !== null,
            isDragging: (nodeId) => this.drag.isDragging(nodeId),
            dropPosition: (nodeId) => this.drag.dropPosition(nodeId),
        });
        this.drag = new DsTreeDragController({
            nodes: () => this.nodes(),
            dropInside: () => this.dropInside(),
            isDisabled: () => this.disabled(),
            isReadonly: () => this.readonly(),
            canDrag: (node) => this.view.canDrag(node),
            onDragStart: (nodeId) => this.focusedId.set(nodeId),
            onMove: (itemId, targetId, position) =>
                this.moveNode(itemId, targetId, position),
            findNode: (nodeId) => this.view.findVisibleNode(nodeId),
            elementFromPoint: (x, y) =>
                this.host.nativeElement.ownerDocument.elementFromPoint(x, y),
        });
        this.keyboard = new DsTreeKeyboardController({
            nodes: () => this.nodes(),
            visibleNodes: () => this.view.visibleNodes(),
            dropInside: () => this.dropInside(),
            isDisabled: () => this.disabled(),
            canDrag: (node) => this.view.canDrag(node),
            canAddChild: (node) => this.view.canAddChild(node),
            canEdit: (node) => this.view.canEdit(node),
            canDelete: (node) => this.view.canDelete(node),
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
            editingId: () => this.edit.editingId(),
            setEditingId: (id) => this.edit.setEditingId(id),
            visibleNodes: () => this.view.visibleNodes(),
            isDisabled: () => this.disabled(),
            isReadonly: () => this.readonly(),
            isEditable: () => this.editable(),
            dropInside: () => this.dropInside(),
            createItem: (parentId) => this.items.create(parentId),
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

    protected onRowFocus(nodeId: string): void {
        if (this.focusedId() !== nodeId) {
            this.focusedId.set(nodeId);
        }
    }

    protected onToggleExpanded(node: DsTreeViewNode): void {
        if (this.disabled() || node.isLeaf) {
            return;
        }
        this.focusNode(node.id);
        this.toggleExpanded(node);
    }

    protected onAddRoot(): void {
        this.addNode(null);
    }

    protected onRenameValue(value: string): void {
        this.edit.setDraft(value);
    }

    protected commitEditing(): void {
        this.edit.commit();
    }

    protected cancelEditing(event?: Event): void {
        this.edit.cancel(event);
    }

    protected beginEditing(item: DsTreeItem): void {
        this.focusedId.set(item.id);
        this.edit.begin(item);
    }

    protected selectNode(node: DsTreeViewNode): void {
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
        if (this.view.expandedSet().has(id)) {
            return;
        }
        this.expandedIds.set([...this.expandedIds(), id]);
    }

    private focusNode(nodeId: string): void {
        this.focusedId.set(nodeId);
        const element = this.host.nativeElement.ownerDocument.getElementById(
            treeNodeElementId(this.treeId, nodeId),
        );
        element?.focus();
    }

    private focusAfterRender(nodeId: string): void {
        afterNextRender(() => this.focusNode(nodeId), {
            injector: this.injector,
        });
    }
}
