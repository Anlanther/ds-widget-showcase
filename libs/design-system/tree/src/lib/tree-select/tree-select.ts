import {
    Component,
    DestroyRef,
    ElementRef,
    Injector,
    TemplateRef,
    afterNextRender,
    computed,
    effect,
    forwardRef,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DsInput } from "@design-system/forms";
import {
    DsOverlayPlacement,
    DsOverlayRef,
    DsOverlayService,
} from "@design-system/overlays";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "@design-system/ui";
import {
    DsTreeNode,
    DsCheckboxTreeSelection,
} from "../checkbox-tree/checkbox-tree.types";
import {
    buildCheckboxTreeModel,
    buildVisibleCheckboxTree,
    createCheckboxTreeSelection,
    filterCheckboxTree,
    toggleCheckboxTreeNode,
    DsCheckboxTreeNodeView,
} from "../checkbox-tree/checkbox-tree.utils";
import { DsCheckboxTreeSummary } from "../checkbox-tree/component/checkbox-tree-summary/checkbox-tree-summary";
import {
    DsHierarchyNode,
    DsHierarchyViewNode,
    buildHierarchyView,
} from "../core/hierarchy-core";
import type { DsTreeSelectValue } from "./tree-select.types";

let nextTreeSelectId = 0;

function nodeIndex(nodes: readonly DsTreeNode[]): Map<string, DsTreeNode> {
    const index = new Map<string, DsTreeNode>();
    const visit = (list: readonly DsTreeNode[]): void => {
        for (const node of list) {
            index.set(node.id, node);
            if (node.children?.length) {
                visit(node.children);
            }
        }
    };
    visit(nodes);
    return index;
}

function filterTree(
    nodes: readonly DsTreeNode[],
    term: string,
): readonly DsTreeNode[] {
    if (!term) {
        return nodes;
    }
    const filtered: DsTreeNode[] = [];
    for (const node of nodes) {
        if (node.name.toLowerCase().includes(term)) {
            filtered.push(node);
            continue;
        }
        const children = filterTree(node.children ?? [], term);
        if (children.length > 0) {
            filtered.push({ ...node, children });
        }
    }
    return filtered;
}

function collectBranchIds(nodes: readonly DsTreeNode[]): string[] {
    const ids: string[] = [];
    const visit = (list: readonly DsTreeNode[]): void => {
        for (const node of list) {
            if (node.children?.length) {
                ids.push(node.id);
                visit(node.children);
            }
        }
    };
    visit(nodes);
    return ids;
}

function toHierarchyNodes(
    nodes: readonly DsTreeNode[],
): readonly DsHierarchyNode<DsTreeNode>[] {
    return nodes.map((node) => ({
        id: node.id,
        data: node,
        disabled: node.disabled,
        children: node.children?.length
            ? toHierarchyNodes(node.children)
            : undefined,
    }));
}

function normalizeSelectedIds(
    value: DsTreeSelectValue,
    multiple: boolean,
): readonly string[] {
    if (multiple) {
        if (Array.isArray(value)) {
            return value.filter(
                (item): item is string => typeof item === "string",
            );
        }
        return typeof value === "string" ? [value] : [];
    }
    if (typeof value === "string") {
        return [value];
    }
    if (Array.isArray(value)) {
        return typeof value[0] === "string" ? [value[0]] : [];
    }
    return [];
}

@Component({
    selector: "ds-tree-select",
    imports: [DsInput, DsIcon, DsCheckboxTreeSummary],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsTreeSelect),
            multi: true,
        },
    ],
    templateUrl: "./tree-select.html",
    styleUrl: "./tree-select.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsTreeSelect implements ControlValueAccessor {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly injector = inject(Injector);
    private readonly overlayService = inject(DsOverlayService);
    private readonly triggerRef =
        viewChild<ElementRef<HTMLButtonElement>>("triggerEl");
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private readonly fallbackId = `ds-tree-select-${++nextTreeSelectId}`;
    private readonly formDisabled = signal(false);
    private overlayRef: DsOverlayRef | null = null;
    private onChange: (value: DsTreeSelectValue) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    readonly nodes = input<readonly DsTreeNode[]>([]);
    readonly value = model<DsTreeSelectValue>(null);
    readonly expandedIds = model<readonly string[]>([]);
    readonly query = model<string>("");
    readonly open = model<boolean>(false);
    readonly multiple = input<boolean>(false);
    readonly placeholder = input<string>("Select an option");
    readonly label = input<string | undefined>(undefined);
    readonly hint = input<string | undefined>(undefined);
    readonly error = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly filterLabel = input<string>("Filter");
    readonly filterPlaceholder = input<string>("Search nodes");
    readonly emptyText = input<string>("No options");
    readonly noResultsText = input<string>("No matches");
    readonly maxHeight = input<string>("30vh");
    readonly showFilter = input<boolean>(true);
    readonly showSummary = input<boolean>(false);
    readonly showCounts = input<boolean>(true);
    readonly clearable = input<boolean>(false);
    readonly clearLabel = input<string>("Clear selection");
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly required = input<boolean>(false);
    readonly invalid = input<boolean>(false);
    readonly size = input<DsSize | undefined>(undefined);
    readonly id = input<string | undefined>(undefined);
    readonly placement = input<DsOverlayPlacement>("bottom-start");

    readonly changed = output<DsTreeSelectValue>();
    readonly opened = output<void>();
    readonly closed = output<void>();
    readonly cleared = output<void>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly triggerId = computed(
        () => this.id() ?? `${this.fallbackId}-trigger`,
    );
    protected readonly labelId = `${this.fallbackId}-label`;
    protected readonly hintId = `${this.fallbackId}-hint`;
    protected readonly errorId = `${this.fallbackId}-error`;
    protected readonly panelId = `${this.fallbackId}-panel`;
    protected readonly searchId = `${this.fallbackId}-search`;
    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
    );
    protected readonly isInvalid = computed(
        () => Boolean(this.error()) || this.invalid(),
    );
    protected readonly selectedIds = computed(() =>
        normalizeSelectedIds(this.value(), this.multiple()),
    );
    protected readonly nodeIndex = computed(() => nodeIndex(this.nodes()));
    protected readonly hasValue = computed(() => this.selectedIds().length > 0);
    protected readonly showClear = computed(
        () =>
            this.clearable() &&
            this.hasValue() &&
            !this.isDisabled() &&
            !this.readonly(),
    );
    protected readonly displayText = computed(() => {
        const selected = this.selectedIds();
        if (this.multiple()) {
            return selected.length > 0
                ? `${selected.length} selected`
                : this.placeholder();
        }
        const first = selected[0];
        return first
            ? (this.nodeIndex().get(first)?.name ?? this.placeholder())
            : this.placeholder();
    });
    private readonly normalizedQuery = computed(() =>
        this.query().trim().toLowerCase(),
    );
    private readonly expandedSet = computed(() => new Set(this.expandedIds()));
    protected readonly singleRows = computed<
        readonly DsHierarchyViewNode<DsTreeNode>[]
    >(() => {
        const term = this.normalizedQuery();
        const filtered = filterTree(this.nodes(), term);
        const expanded = term
            ? new Set(collectBranchIds(filtered))
            : this.expandedSet();
        return buildHierarchyView(toHierarchyNodes(filtered), expanded);
    });
    private readonly multiModel = computed(() =>
        buildCheckboxTreeModel(this.nodes(), new Set(this.selectedIds())),
    );
    protected readonly multiSelection = computed<DsCheckboxTreeSelection>(
        () =>
            createCheckboxTreeSelection(this.multiModel(), this.selectedIds())
                .selection,
    );
    protected readonly multiRows = computed<readonly DsCheckboxTreeNodeView[]>(
        () => {
            const term = this.normalizedQuery();
            const roots = filterCheckboxTree(this.multiModel().roots, term);
            const expanded = term
                ? new Set(collectBranchIds(filterTree(this.nodes(), term)))
                : this.expandedSet();
            return buildVisibleCheckboxTree(
                roots,
                expanded,
                term.length > 0,
                new Set(),
            );
        },
    );
    protected readonly isEmpty = computed(() =>
        this.multiple()
            ? this.multiRows().length === 0
            : this.singleRows().length === 0,
    );
    protected readonly emptyMessage = computed(() =>
        this.normalizedQuery().length > 0 && this.nodes().length > 0
            ? this.noResultsText()
            : this.emptyText(),
    );

    constructor() {
        effect(() => {
            const open = this.open();
            const template = this.templateRef();
            const trigger = this.triggerRef();
            if (open && template && trigger && !this.overlayRef) {
                this.openOverlay(template, trigger.nativeElement);
            } else if (!open && this.overlayRef) {
                this.overlayRef.close("programmatic");
            }
        });

        inject(DestroyRef).onDestroy(() => {
            this.overlayRef?.close("destroy");
            this.overlayRef = null;
        });
    }

    writeValue(value: unknown): void {
        if (this.multiple()) {
            const next = Array.isArray(value)
                ? value.filter(
                      (item): item is string => typeof item === "string",
                  )
                : typeof value === "string"
                  ? [value]
                  : [];
            this.value.set(next);
            return;
        }
        this.value.set(
            typeof value === "string"
                ? value
                : Array.isArray(value) && typeof value[0] === "string"
                  ? value[0]
                  : null,
        );
    }

    registerOnChange(fn: (value: DsTreeSelectValue) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected onTriggerClick(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        if (this.open()) {
            this.overlayRef?.close("trigger");
        } else {
            this.openPanel();
        }
    }

    protected onTriggerKeydown(event: KeyboardEvent): void {
        if (this.isDisabled()) {
            return;
        }
        if (event.key === "ArrowDown" && !this.open()) {
            event.preventDefault();
            this.openPanel();
        } else if (event.key === "Escape" && this.open()) {
            event.preventDefault();
            this.overlayRef?.close("escape");
        }
    }

    protected onTriggerFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onTriggerBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }

    protected toggleExpanded(nodeId: string): void {
        const current = this.expandedIds();
        this.expandedIds.set(
            current.includes(nodeId)
                ? current.filter((id) => id !== nodeId)
                : [...current, nodeId],
        );
    }

    protected selectSingle(node: DsTreeNode): void {
        if (this.isDisabled() || this.readonly() || node.disabled) {
            return;
        }
        this.commitValue(node.id);
        this.overlayRef?.close("select");
        this.triggerRef()?.nativeElement.focus();
    }

    protected toggleMulti(nodeId: string): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        const model = this.multiModel();
        const current = this.selectedIds();
        const next = toggleCheckboxTreeNode(model, current, nodeId);
        const same =
            next.length === current.length &&
            next.every((id, index) => id === current[index]);
        if (!same) {
            this.commitValue(next);
        }
    }

    protected clear(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.commitValue(this.multiple() ? [] : null);
        this.cleared.emit();
        this.triggerRef()?.nativeElement.focus();
    }

    protected isSelected(nodeId: string): boolean {
        return this.selectedIds().includes(nodeId);
    }

    private commitValue(next: DsTreeSelectValue): void {
        this.value.set(next);
        this.onChange(next);
        this.onTouched();
        this.changed.emit(next);
    }

    private openPanel(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.query.set("");
        this.open.set(true);
    }

    private openOverlay(
        template: TemplateRef<unknown>,
        anchor: HTMLElement,
    ): void {
        let ref: DsOverlayRef | null = null;
        ref = this.overlayService.openTemplate({
            template,
            anchor,
            placement: this.placement(),
            matchAnchorWidth: true,
            modal: false,
            interactive: true,
            lockScroll: false,
            trapFocus: false,
            focusOnOpen: false,
            restoreFocus: false,
            closeOnEscape: true,
            closeOnOutsidePointer: true,
            density: this.size() ?? undefined,
            onClose: () => {
                if (this.overlayRef !== ref) {
                    return;
                }
                this.overlayRef = null;
                if (this.open()) {
                    this.open.set(false);
                }
                this.closed.emit();
            },
        });
        this.overlayRef = ref;
        this.opened.emit();
        afterNextRender(
            () => {
                const doc = this.host.nativeElement.ownerDocument;
                const input = doc.getElementById(this.searchId);
                if (input instanceof HTMLInputElement) {
                    input.focus();
                }
            },
            { injector: this.injector },
        );
    }
}
