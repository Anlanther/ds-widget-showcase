import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
    model,
    output,
    signal,
} from "@angular/core";
import { DsBadge, DsButton } from "@design-system/ui";
import { DsInput, DsSelect, DsToggle } from "@design-system/forms";
import {
    DsGridList,
    DsGridTile,
    DsInline,
    DsStack,
} from "@design-system/layout";
import type { DsSelectOption, DsSelectValue } from "@design-system/forms";
import { DsDialog, DsDialogFooter } from "@design-system/overlays";
import {
    DEFAULT_WIDGET_FRAME_CONFIG,
    type WidgetFrameConfig,
    type WidgetMetadata,
} from "@shared-state/shared-state";
import {
    WIDGET_DEFAULT_COLS,
    WIDGET_DEFAULT_ROWS,
    WIDGET_MAX_COLS,
    WIDGET_MAX_ROWS,
    WIDGET_MIN_COLS,
    WIDGET_MIN_ROWS,
} from "../../constants/widget-grid.constants";
import type {
    WidgetEditorValue,
    WorkspaceWidget,
} from "../../models/workbench.model";
import { WidgetCatalog } from "../../../../core/federation/widget-catalog";
import {
    resolveWidgetFrameConfig,
    widgetFrameOverride,
} from "../../state/workbench/widget-frame-config";
import { createWidgetUuid } from "../../state/workbench/widget-layout";

interface WidgetEditorSource {
    readonly open: boolean;
    readonly widget: WorkspaceWidget | undefined;
    readonly defaultType: string;
}

interface WidgetEditorFieldSource {
    readonly widget: WorkspaceWidget | undefined;
    readonly definition: WidgetMetadata | undefined;
}

function parseTags(value: string): readonly string[] {
    const seen = new Set<string>();
    const tags: string[] = [];
    for (const raw of value.split(",")) {
        const tag = raw.trim();
        if (!tag) {
            continue;
        }
        const key = tag.toLowerCase();
        if (seen.has(key)) {
            continue;
        }
        seen.add(key);
        tags.push(tag);
    }
    return tags;
}

function parseWholeNumber(
    value: string,
    minimum: number,
    maximum: number,
): number | undefined {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) {
        return undefined;
    }
    const parsed = Number(trimmed);
    return parsed >= minimum && parsed <= maximum ? parsed : undefined;
}

@Component({
    selector: "app-widget-editor-dialog",
    imports: [
        DsDialog,
        DsDialogFooter,
        DsGridList,
        DsGridTile,
        DsInline,
        DsInput,
        DsSelect,
        DsToggle,
        DsBadge,
        DsButton,
        DsStack,
    ],
    templateUrl: "./widget-editor-dialog.html",
    styleUrl: "./widget-editor-dialog.scss",
})
export class WidgetEditorDialog {
    private readonly catalog = inject(WidgetCatalog);

    readonly open = model<boolean>(false);
    readonly widget = input<WorkspaceWidget | undefined>(undefined);
    readonly workspaceName = input<string>("");
    readonly saved = output<WidgetEditorValue>();

    protected readonly minCols = WIDGET_MIN_COLS;
    protected readonly minRows = WIDGET_MIN_ROWS;
    protected readonly maxCols = WIDGET_MAX_COLS;
    protected readonly maxRows = WIDGET_MAX_ROWS;

    protected readonly isEdit = computed(() => Boolean(this.widget()), {
        debugName: "widgetEditorDialog.isEdit",
    });
    protected readonly heading = computed(
        () => (this.isEdit() ? "Edit widget" : "Add widget"),
        { debugName: "widgetEditorDialog.heading" },
    );
    protected readonly dialogDescription = computed(
        () =>
            this.isEdit()
                ? "Update the metadata and grid size for this widget."
                : `Place a new widget in ${this.workspaceName() || "this workspace"}.`,
        { debugName: "widgetEditorDialog.dialogDescription" },
    );
    protected readonly submitLabel = computed(
        () => (this.isEdit() ? "Save changes" : "Add widget"),
        { debugName: "widgetEditorDialog.submitLabel" },
    );
    protected readonly kindOptions = computed<readonly DsSelectOption[]>(
        () =>
            this.catalog.entries().map(({ metadata }) => ({
                value: metadata.type,
                label: metadata.name,
                description: metadata.description,
                icon: metadata.icon,
            })),
        { debugName: "widgetEditorDialog.kindOptions" },
    );
    private readonly definitions = computed(
        () =>
            new Map<string, WidgetMetadata>(
                this.catalog
                    .entries()
                    .map(({ metadata }) => [metadata.type, metadata]),
            ),
        { debugName: "widgetEditorDialog.definitions" },
    );
    private readonly defaultDefinition = computed(
        () => this.catalog.entries()[0]?.metadata,
        { debugName: "widgetEditorDialog.defaultDefinition" },
    );

    private readonly source = computed<WidgetEditorSource>(
        () => ({
            open: this.open(),
            widget: this.widget(),
            defaultType: this.defaultDefinition()?.type ?? "",
        }),
        { debugName: "widgetEditorDialog.source" },
    );

    protected readonly kind = linkedSignal<WidgetEditorSource, string>({
        source: this.source,
        computation: ({ widget, defaultType }) => widget?.type ?? defaultType,
        debugName: "widgetEditorDialog.kind",
    });

    private readonly fieldSource = computed<WidgetEditorFieldSource>(
        () => {
            const widget = this.widget();
            return {
                widget,
                definition: widget
                    ? this.definitions().get(widget.type)
                    : (this.definitions().get(this.kind()) ??
                      this.defaultDefinition()),
            };
        },
        { debugName: "widgetEditorDialog.fieldSource" },
    );

    protected readonly name = linkedSignal<WidgetEditorFieldSource, string>({
        source: this.fieldSource,
        computation: ({ widget, definition }) =>
            widget?.metadata.name ?? definition?.name ?? "",
        debugName: "widgetEditorDialog.name",
    });
    protected readonly description = linkedSignal<
        WidgetEditorFieldSource,
        string
    >({
        source: this.fieldSource,
        computation: ({ widget, definition }) =>
            widget?.metadata.description ?? definition?.description ?? "",
        debugName: "widgetEditorDialog.description",
    });
    protected readonly tagsText = linkedSignal<WidgetEditorFieldSource, string>(
        {
            source: this.fieldSource,
            computation: ({ widget, definition }) =>
                (widget?.metadata.tags ?? definition?.tags ?? []).join(", "),
            debugName: "widgetEditorDialog.tagsText",
        },
    );
    protected readonly colsText = linkedSignal<WidgetEditorFieldSource, string>(
        {
            source: this.fieldSource,
            computation: ({ widget, definition }) =>
                String(
                    widget?.layout.cols ??
                        definition?.defaultCols ??
                        WIDGET_DEFAULT_COLS,
                ),
            debugName: "widgetEditorDialog.colsText",
        },
    );
    protected readonly rowsText = linkedSignal<WidgetEditorFieldSource, string>(
        {
            source: this.fieldSource,
            computation: ({ widget, definition }) =>
                String(
                    widget?.layout.rows ??
                        definition?.defaultRows ??
                        WIDGET_DEFAULT_ROWS,
                ),
            debugName: "widgetEditorDialog.rowsText",
        },
    );
    protected readonly hideHeader = linkedSignal<
        WidgetEditorFieldSource,
        boolean
    >({
        source: this.fieldSource,
        computation: ({ widget, definition }) =>
            widget?.frame?.hideHeader ??
            definition?.frame?.hideHeader ??
            DEFAULT_WIDGET_FRAME_CONFIG.hideHeader,
        debugName: "widgetEditorDialog.hideHeader",
    });
    protected readonly transparentBackground = linkedSignal<
        WidgetEditorFieldSource,
        boolean
    >({
        source: this.fieldSource,
        computation: ({ widget, definition }) =>
            widget?.frame?.transparentBackground ??
            definition?.frame?.transparentBackground ??
            DEFAULT_WIDGET_FRAME_CONFIG.transparentBackground,
        debugName: "widgetEditorDialog.transparentBackground",
    });
    protected readonly uuid = linkedSignal<WidgetEditorSource, string>({
        source: this.source,
        computation: ({ widget }) =>
            widget?.metadata.uuid ?? createWidgetUuid(),
        debugName: "widgetEditorDialog.uuid",
    });

    protected readonly tags = computed(() => parseTags(this.tagsText()), {
        debugName: "widgetEditorDialog.tags",
    });
    private readonly parsedSize = computed(
        () => ({
            cols: parseWholeNumber(
                this.colsText(),
                WIDGET_MIN_COLS,
                WIDGET_MAX_COLS,
            ),
            rows: parseWholeNumber(
                this.rowsText(),
                WIDGET_MIN_ROWS,
                WIDGET_MAX_ROWS,
            ),
        }),
        { debugName: "widgetEditorDialog.parsedSize" },
    );
    private readonly attempted = signal(false, {
        debugName: "widgetEditorDialog.attempted",
    });

    protected readonly nameError = computed(
        () => {
            if (!this.attempted()) {
                return undefined;
            }
            return this.name().trim().length === 0
                ? "Name is required"
                : undefined;
        },
        { debugName: "widgetEditorDialog.nameError" },
    );
    protected readonly colsError = computed(
        () => {
            if (!this.attempted() || this.parsedSize().cols !== undefined) {
                return undefined;
            }
            return `Enter a whole number from ${WIDGET_MIN_COLS} to ${WIDGET_MAX_COLS}`;
        },
        { debugName: "widgetEditorDialog.colsError" },
    );
    protected readonly rowsError = computed(
        () => {
            if (!this.attempted() || this.parsedSize().rows !== undefined) {
                return undefined;
            }
            return `Enter a whole number from ${WIDGET_MIN_ROWS} to ${WIDGET_MAX_ROWS}`;
        },
        { debugName: "widgetEditorDialog.rowsError" },
    );
    private readonly isValid = computed(
        () =>
            this.name().trim().length > 0 &&
            this.kind().length > 0 &&
            this.parsedSize().cols !== undefined &&
            this.parsedSize().rows !== undefined,
        { debugName: "widgetEditorDialog.isValid" },
    );

    protected onOpenChange(open: boolean): void {
        this.open.set(open);
        if (!open) {
            this.attempted.set(false);
        }
    }

    protected onKindChange(value: DsSelectValue): void {
        if (typeof value === "string" && value.length > 0) {
            this.kind.set(value);
        }
    }

    protected onResetFrame(): void {
        const defaults = resolveWidgetFrameConfig(
            undefined,
            this.fieldSource().definition?.frame,
        );
        this.hideHeader.set(defaults.hideHeader);
        this.transparentBackground.set(defaults.transparentBackground);
    }

    protected onSave(): void {
        this.attempted.set(true);
        if (!this.isValid()) {
            return;
        }
        const cols = this.parsedSize().cols;
        const rows = this.parsedSize().rows;
        if (cols === undefined || rows === undefined) {
            return;
        }
        const frame: WidgetFrameConfig | undefined = widgetFrameOverride(
            {
                hideHeader: this.hideHeader(),
                transparentBackground: this.transparentBackground(),
            },
            this.fieldSource().definition?.frame,
        );
        this.saved.emit({
            type: this.kind(),
            metadata: {
                uuid: this.uuid(),
                name: this.name().trim(),
                description: this.description().trim(),
                tags: this.tags(),
            },
            size: { cols, rows },
            ...(frame ? { frame } : {}),
        });
        this.open.set(false);
    }

    protected onCancel(): void {
        this.open.set(false);
    }
}
