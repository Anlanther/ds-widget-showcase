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
    model,
    output,
    signal,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DsSize } from "@design-system/tokens";
import { DsInput } from "@design-system/forms";
import { DsCheckboxTreeList } from "./components/checkbox-tree-list/checkbox-tree-list";
import type {
    DsCheckboxTreeNodeFocus,
    DsCheckboxTreeNodeKeydown,
} from "./components/checkbox-tree-list/checkbox-tree-list";
import { DsCheckboxTreeSummary } from "./components/checkbox-tree-summary/checkbox-tree-summary";
import { CheckboxTreeFocusController } from "./checkbox-tree-focus";
import {
    findFirstCheckboxTreeChild,
    isCheckboxTreeNavigationKey,
    resolveCheckboxTreeKeydown,
} from "./utils/checkbox-tree-keyboard.utils";
import { CheckboxTreeState } from "./checkbox-tree.state";
import { DsCheckboxTreeChange, DsTreeNode } from "./checkbox-tree.types";
import { DsCheckboxTreeNodeView } from "./utils/checkbox-tree.utils";

let nextCheckboxTreeId = 0;

/** Hierarchical checkbox tree with cascading leaf selection and filtering. */
@Component({
    selector: "ds-checkbox-tree",
    imports: [DsInput, DsCheckboxTreeList, DsCheckboxTreeSummary],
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
    private onChange: (value: readonly string[]) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    /** Hierarchical node definitions. */
    readonly nodes = input<readonly DsTreeNode[]>([]);
    /** Selected enabled leaf ids; supports two-way binding and Angular forms. */
    readonly value = model<readonly string[]>([]);
    /** Expanded parent ids; supports two-way binding. */
    readonly expandedIds = model<readonly string[]>([]);
    /** Search text bound to the built-in filter input. */
    readonly query = model<string>("");
    /** Renders the built-in filter input. */
    readonly showFilter = input<boolean>(true);
    /** Renders the checkbox tree summary below the tree. */
    readonly showSummary = input<boolean>(true);
    /** Shows selected and total enabled leaf counts on non-leaf nodes. */
    readonly showCounts = input<boolean>(true);
    /** Visible label and accessible name source. */
    readonly label = input<string | undefined>(undefined);
    /** Helper text; linked with aria-describedby when no error exists. */
    readonly hint = input<string | undefined>(undefined);
    /** Error text; invalidates the control and wins aria-describedby. */
    readonly error = input<string | undefined>(undefined);
    /** Label for the built-in filter input. */
    readonly filterLabel = input<string>("Filter");
    /** Placeholder for the built-in filter input. */
    readonly filterPlaceholder = input<string>("Search nodes");
    /** Shown when there are no nodes. */
    readonly emptyText = input<string>("No options");
    /** Shown when an active filter matches nothing. */
    readonly noResultsText = input<string>("No matches");
    /** Maximum height of the scrollable tree panel. */
    readonly maxHeight = input<string | undefined>("30vh");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Combined with the form disabled state and blocks all interaction. */
    readonly disabled = input<boolean>(false);
    /** Blocks selection changes while allowing expansion and filtering. */
    readonly readonly = input<boolean>(false);
    /** Shows a visual asterisk. */
    readonly required = input<boolean>(false);
    /** Applies invalid styling and aria-invalid state. */
    readonly invalid = input<boolean>(false);
    /** Base id; generated when omitted. */
    readonly id = input<string | undefined>(undefined);
    /** Fallback accessible name when no visible label is provided. */
    readonly ariaLabel = input<string | undefined>(undefined);

    readonly changed = output<DsCheckboxTreeChange>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    private readonly state = new CheckboxTreeState({
        nodes: this.nodes,
        value: this.value,
        expandedIds: this.expandedIds,
        query: this.query,
    });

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
    protected readonly isFiltering = this.state.isFiltering;
    protected readonly visibleNodes = this.state.visibleNodes;
    protected readonly activeNodeId = this.state.activeNodeId;
    protected readonly describedBy = computed(() => {
        if (this.error()) {
            return this.errorId();
        }
        if (this.hint()) {
            return this.hintId();
        }
        return null;
    });
    protected readonly emptyMessage = computed(() => {
        if (this.nodes().length === 0 || !this.isFiltering()) {
            return this.emptyText();
        }
        return this.noResultsText();
    });
    protected readonly treeAriaLabel = computed(() =>
        this.label() ? null : (this.ariaLabel() ?? "Options"),
    );
    protected readonly treeLabelledBy = computed(() =>
        this.label() ? this.labelId() : null,
    );
    protected readonly nodeElementId = (nodeId: string): string =>
        `${this.treeId()}-node-${encodeURIComponent(nodeId)}`;
    private readonly focusController = new CheckboxTreeFocusController(
        this.host.nativeElement,
        this.nodeElementId,
        (nodeId) => this.state.setActiveNode(nodeId),
    );

    readonly selection = this.state.selection;

    constructor() {
        this.destroyRef.onDestroy(() => this.focusController.dispose());
    }

    writeValue(value: unknown): void {
        const selected = Array.isArray(value)
            ? value.filter((item): item is string => typeof item === "string")
            : [];
        this.value.set(selected);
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

    protected onQueryChange(query: string): void {
        this.state.setQuery(query);
    }

    protected onRowFocus(payload: DsCheckboxTreeNodeFocus): void {
        this.state.setActiveNode(payload.nodeId);
        this.focused.emit(payload.event);
    }

    protected onFocusOut(event: FocusEvent): void {
        const next = event.relatedTarget;
        if (next && this.host.nativeElement.contains(next as Node)) {
            return;
        }
        this.onTouched();
        this.blurred.emit(event);
    }

    protected onToggleExpanded(node: DsCheckboxTreeNodeView): void {
        if (this.isDisabled() || node.isLeaf) {
            return;
        }
        this.focusController.focus(node);
        this.state.setExpanded(node.id, !node.isExpanded);
    }

    protected onToggleSelected(node: DsCheckboxTreeNodeView): void {
        if (this.isDisabled()) {
            return;
        }
        this.focusController.focus(node);
        this.toggleNode(node);
    }

    protected onNodeKeydown(payload: DsCheckboxTreeNodeKeydown): void {
        const { event, node } = payload;
        if (this.isDisabled()) {
            return;
        }

        const visible = this.visibleNodes();
        const index = visible.findIndex((item) => item.id === node.id);
        const allowTypeahead =
            event.key.length === 1 &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.altKey;
        const action = resolveCheckboxTreeKeydown(
            event.key,
            node,
            visible,
            index,
            allowTypeahead,
        );
        if (isCheckboxTreeNavigationKey(event.key)) {
            event.preventDefault();
        }
        if (!action) {
            return;
        }

        switch (action.type) {
            case "focus":
                this.focusController.focus(action.node);
                return;
            case "expand":
                if (action.focusFirstChild) {
                    this.expandAndFocusChild(node);
                } else {
                    this.state.setExpanded(action.nodeId, action.expanded);
                }
                return;
            case "toggle":
                this.toggleNode(action.node);
                return;
            case "typeahead":
                this.focusController.typeahead(
                    action.character,
                    visible,
                    index,
                );
                return;
        }
    }

    private expandAndFocusChild(node: DsCheckboxTreeNodeView): void {
        this.state.setExpanded(node.id, true);
        const updated = this.visibleNodes();
        const currentIndex = updated.findIndex((item) => item.id === node.id);
        const firstChild = findFirstCheckboxTreeChild(
            updated,
            node.id,
            currentIndex,
        );
        if (firstChild) {
            afterNextRender(() => this.focusController.focus(firstChild), {
                injector: this.injector,
            });
        }
    }

    private toggleNode(node: DsCheckboxTreeNodeView): void {
        if (this.isNodeDisabled(node)) {
            return;
        }
        const change = this.state.toggleNode(node.id);
        if (!change) {
            return;
        }
        this.onChange(change.selectedIds);
        this.onTouched();
        this.changed.emit(change);
    }

    private isNodeDisabled(node: DsCheckboxTreeNodeView): boolean {
        return this.isDisabled() || this.readonly() || node.isDisabled;
    }
}
