import {
    Component,
    DestroyRef,
    ElementRef,
    Injector,
    afterNextRender,
    computed,
    forwardRef,
    inject,
    input,
    linkedSignal,
    model,
    output,
    signal,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "@design-system/ui";
import { DsInput } from "../input/input";
import { DsCheckboxTreeSummary } from "./checkbox-tree-summary";
import {
    DsCheckboxTreeChange,
    DsCheckboxTreeSelection,
    DsTreeNode,
} from "./checkbox-tree.types";
import {
    DsCheckboxTreeNodeView,
    buildCheckboxTreeModel,
    buildVisibleCheckboxTree,
    createCheckboxTreeSelection,
    filterCheckboxTree,
    toggleCheckboxTreeNode,
} from "./checkbox-tree.utils";

let nextCheckboxTreeId = 0;

@Component({
    selector: "ds-checkbox-tree",
    imports: [DsIcon, DsInput, DsCheckboxTreeSummary],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsCheckboxTree),
            multi: true,
        },
    ],
    templateUrl: "./checkbox-tree.html",
    styleUrl: "./checkbox-tree.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsCheckboxTree implements ControlValueAccessor {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly destroyRef = inject(DestroyRef);
    private readonly injector = inject(Injector);
    private readonly instanceId = ++nextCheckboxTreeId;
    private readonly fallbackId = `ds-checkbox-tree-${this.instanceId}`;
    private readonly formDisabled = signal(false);
    private readonly focusedId = signal<string | null>(null);
    private typeaheadBuffer = "";
    private typeaheadTimer: ReturnType<typeof setTimeout> | null = null;
    private onChange: (value: readonly string[]) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    readonly nodes = input<readonly DsTreeNode[]>([]);
    readonly value = model<readonly string[]>([]);
    readonly expandedIds = model<readonly string[]>([]);
    readonly query = model<string>("");
    readonly showFilter = input<boolean>(true);
    readonly showSummary = input<boolean>(true);
    readonly showCounts = input<boolean>(true);
    readonly label = input<string | undefined>(undefined);
    readonly hint = input<string | undefined>(undefined);
    readonly error = input<string | undefined>(undefined);
    readonly filterLabel = input<string>("Filter");
    readonly filterPlaceholder = input<string>("Search nodes");
    readonly emptyText = input<string>("No options");
    readonly noResultsText = input<string>("No matches");
    readonly maxHeight = input<string | undefined>("30vh");
    readonly size = input<DsSize | undefined>(undefined);
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly required = input<boolean>(false);
    readonly invalid = input<boolean>(false);
    readonly id = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);

    readonly changed = output<DsCheckboxTreeChange>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    private readonly model = computed(() =>
        buildCheckboxTreeModel(this.nodes(), new Set(this.value())),
    );
    private readonly normalizedQuery = computed(() =>
        this.query().trim().toLowerCase(),
    );
    private readonly expandedSet = computed(
        () => new Set(this.expandedIds()),
    );
    private readonly collapsedDuringFilter = linkedSignal<
        string,
        ReadonlySet<string>
    >({
        source: this.query,
        computation: () => new Set<string>(),
        debugName: "dsCheckboxTree.collapsedDuringFilter",
    });
    private readonly selectionState = computed(() =>
        createCheckboxTreeSelection(this.model(), this.value()),
    );

    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
    );
    protected readonly isInvalid = computed(
        () => Boolean(this.error()) || this.invalid(),
    );
    protected readonly treeId = computed(() => this.id() ?? this.fallbackId);
    protected readonly labelId = computed(() => `${this.treeId()}-label`);
    protected readonly hintId = computed(() => `${this.treeId()}-hint`);
    protected readonly errorId = computed(() => `${this.treeId()}-error`);
    protected readonly isFiltering = computed(
        () => this.normalizedQuery().length > 0,
    );
    protected readonly describedBy = computed(() => {
        if (this.error()) {
            return this.errorId();
        }
        if (this.hint()) {
            return this.hintId();
        }
        return null;
    });
    protected readonly visibleNodes = computed(() => {
        const query = this.normalizedQuery();
        const filtered = filterCheckboxTree(this.model().roots, query);
        return buildVisibleCheckboxTree(
            filtered,
            this.expandedSet(),
            query.length > 0,
            this.collapsedDuringFilter(),
        );
    });
    protected readonly activeNodeId = computed(() => {
        const visible = this.visibleNodes();
        const current = this.focusedId();
        if (current && visible.some((node) => node.id === current)) {
            return current;
        }
        return visible[0]?.id ?? null;
    });
    protected readonly emptyMessage = computed(() => {
        if (this.nodes().length === 0 || !this.isFiltering()) {
            return this.emptyText();
        }
        return this.noResultsText();
    });

    readonly selection = computed<DsCheckboxTreeSelection>(
        () => this.selectionState().selection,
    );

    constructor() {
        this.destroyRef.onDestroy(() => this.clearTypeaheadTimer());
    }

    writeValue(value: unknown): void {
        if (Array.isArray(value)) {
            this.value.set(
                value.filter((item): item is string => typeof item === "string"),
            );
            return;
        }
        this.value.set([]);
    }

    registerOnChange(fn: (value: readonly string[]) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected nodeElementId(nodeId: string): string {
        return `${this.treeId()}-node-${encodeURIComponent(nodeId)}`;
    }

    protected tabIndex(node: DsCheckboxTreeNodeView): number {
        return !this.isDisabled() && this.activeNodeId() === node.id
            ? 0
            : -1;
    }

    protected isNodeDisabled(node: DsCheckboxTreeNodeView): boolean {
        return this.isDisabled() || this.readonly() || node.isDisabled;
    }

    protected onQueryChange(query: string): void {
        this.query.set(query);
    }

    protected onRowFocus(event: FocusEvent, nodeId: string): void {
        this.focusedId.set(nodeId);
        this.focused.emit(event);
    }

    protected onFocusOut(event: FocusEvent): void {
        const next = event.relatedTarget;
        if (next && this.host.nativeElement.contains(next as Node)) {
            return;
        }
        this.onTouched();
        this.blurred.emit(event);
    }

    protected onToggleExpanded(
        event: MouseEvent,
        node: DsCheckboxTreeNodeView,
    ): void {
        event.stopPropagation();
        if (this.isDisabled() || node.isLeaf) {
            return;
        }
        this.focusNode(node);
        this.setExpanded(node.id, !node.isExpanded);
    }

    protected onToggleSelected(
        event: MouseEvent,
        node: DsCheckboxTreeNodeView,
    ): void {
        event.stopPropagation();
        if (this.isDisabled()) {
            return;
        }
        this.focusNode(node);
        this.toggleNode(node);
    }

    protected onNodeKeydown(
        event: KeyboardEvent,
        node: DsCheckboxTreeNodeView,
    ): void {
        if (this.isDisabled()) {
            return;
        }

        const visible = this.visibleNodes();
        const index = visible.findIndex((item) => item.id === node.id);

        switch (event.key) {
            case "ArrowDown": {
                event.preventDefault();
                if (index >= 0 && index < visible.length - 1) {
                    this.focusNode(visible[index + 1]);
                }
                return;
            }
            case "ArrowUp": {
                event.preventDefault();
                if (index > 0) {
                    this.focusNode(visible[index - 1]);
                }
                return;
            }
            case "Home": {
                event.preventDefault();
                if (visible.length > 0) {
                    this.focusNode(visible[0]);
                }
                return;
            }
            case "End": {
                event.preventDefault();
                if (visible.length > 0) {
                    this.focusNode(visible[visible.length - 1]);
                }
                return;
            }
            case "ArrowRight": {
                event.preventDefault();
                if (node.isLeaf) {
                    return;
                }
                if (!node.isExpanded) {
                    this.setExpanded(node.id, true);
                    const updated = this.visibleNodes();
                    const currentIndex = updated.findIndex(
                        (item) => item.id === node.id,
                    );
                    const firstChild =
                        currentIndex >= 0
                            ? updated[currentIndex + 1]
                            : undefined;
                    if (firstChild) {
                        afterNextRender(
                            () => this.focusNode(firstChild),
                            { injector: this.injector },
                        );
                    }
                } else {
                    const next = visible[index + 1];
                    if (next && next.parentId === node.id) {
                        this.focusNode(next);
                    }
                }
                return;
            }
            case "ArrowLeft": {
                event.preventDefault();
                if (!node.isLeaf && node.isExpanded) {
                    this.setExpanded(node.id, false);
                } else if (node.parentId) {
                    const parent = visible.find(
                        (item) => item.id === node.parentId,
                    );
                    if (parent) {
                        this.focusNode(parent);
                    }
                }
                return;
            }
            case " ": {
                event.preventDefault();
                this.toggleNode(node);
                return;
            }
            case "Enter": {
                event.preventDefault();
                if (!node.isLeaf) {
                    this.setExpanded(node.id, !node.isExpanded);
                } else {
                    this.toggleNode(node);
                }
                return;
            }
            default: {
                if (
                    event.key.length === 1 &&
                    !event.ctrlKey &&
                    !event.metaKey &&
                    !event.altKey
                ) {
                    this.typeahead(event.key, visible, index);
                }
            }
        }
    }

    private setExpanded(nodeId: string, expanded: boolean): void {
        if (this.isFiltering()) {
            const next = new Set(this.collapsedDuringFilter());
            if (expanded) {
                next.delete(nodeId);
            } else {
                next.add(nodeId);
            }
            this.collapsedDuringFilter.set(next);
            return;
        }

        const current = this.expandedIds();
        const isExpanded = current.includes(nodeId);
        if (expanded === isExpanded) {
            return;
        }
        this.expandedIds.set(
            expanded
                ? [...current, nodeId]
                : current.filter((id) => id !== nodeId),
        );
    }

    private toggleNode(node: DsCheckboxTreeNodeView): void {
        if (this.isNodeDisabled(node)) {
            return;
        }

        const model = this.model();
        const normalized = this.selectionState().selectedIds;
        const next = toggleCheckboxTreeNode(model, normalized, node.id);
        if (next === normalized) {
            return;
        }

        const state = createCheckboxTreeSelection(model, next);
        this.value.set(state.selectedIds);
        this.onChange(state.selectedIds);
        this.onTouched();
        this.changed.emit({
            selectedIds: state.selectedIds,
            selectedItems: state.selectedItems,
            selection: state.selection,
        });
    }

    private focusNode(node: DsCheckboxTreeNodeView): void {
        this.focusedId.set(node.id);
        const element = this.host.nativeElement.ownerDocument.getElementById(
            this.nodeElementId(node.id),
        );
        element?.focus();
    }

    private typeahead(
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

        if (visible.length === 0) {
            return;
        }
        const start = currentIndex >= 0 ? currentIndex + 1 : 0;
        const ordered = [
            ...visible.slice(start),
            ...visible.slice(0, start),
        ];
        const match = ordered.find((item) =>
            item.name.toLowerCase().startsWith(this.typeaheadBuffer),
        );
        if (match) {
            this.focusNode(match);
        }
    }

    private clearTypeaheadTimer(): void {
        if (this.typeaheadTimer !== null) {
            clearTimeout(this.typeaheadTimer);
            this.typeaheadTimer = null;
        }
    }
}
