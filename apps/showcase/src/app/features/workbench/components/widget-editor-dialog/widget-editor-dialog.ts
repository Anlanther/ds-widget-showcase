import {
    Component,
    computed,
    input,
    linkedSignal,
    model,
    output,
    signal,
} from "@angular/core";
import { DsBadge, DsButton } from "@design-system/ui";
import { DsInput, DsSelect } from "@design-system/forms";
import type { DsSelectOption, DsSelectValue } from "@design-system/forms";
import { DsDialog, DsDialogFooter } from "@design-system/overlays";
import {
    DEFAULT_WIDGET_KIND,
    WIDGET_KIND_LIST,
    getWidgetKindCatalogEntry,
} from "../../constants/widget-catalog.constants";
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
    WidgetKind,
    WorkspaceWidget,
} from "../../models/workbench.model";
import { createWidgetUuid } from "../../state/widget-layout";

interface WidgetEditorSource {
    readonly open: boolean;
    readonly widget: WorkspaceWidget | undefined;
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
    imports: [DsDialog, DsDialogFooter, DsInput, DsSelect, DsBadge, DsButton],
    templateUrl: "./widget-editor-dialog.html",
    styleUrl: "./widget-editor-dialog.scss",
})
export class WidgetEditorDialog {
    readonly open = model<boolean>(false);
    readonly widget = input<WorkspaceWidget | undefined>(undefined);
    readonly workspaceName = input<string>("");
    readonly saved = output<WidgetEditorValue>();

    protected readonly minCols = WIDGET_MIN_COLS;
    protected readonly minRows = WIDGET_MIN_ROWS;
    protected readonly maxCols = WIDGET_MAX_COLS;
    protected readonly maxRows = WIDGET_MAX_ROWS;

    protected readonly isEdit = computed(() => Boolean(this.widget()));
    protected readonly heading = computed(() =>
        this.isEdit() ? "Edit widget" : "Add widget",
    );
    protected readonly dialogDescription = computed(() =>
        this.isEdit()
            ? "Update the metadata and grid size for this widget."
            : `Place a new widget in ${this.workspaceName() || "this workspace"}.`,
    );
    protected readonly submitLabel = computed(() =>
        this.isEdit() ? "Save changes" : "Add widget",
    );
    protected readonly kindOptions: readonly DsSelectOption[] =
        WIDGET_KIND_LIST.map((entry) => ({
            value: entry.kind,
            label: entry.label,
            description: entry.description,
            icon: entry.icon,
        }));

    private readonly source = computed<WidgetEditorSource>(() => ({
        open: this.open(),
        widget: this.widget(),
    }));

    protected readonly kind = linkedSignal<WidgetEditorSource, WidgetKind>({
        source: this.source,
        computation: ({ widget }) => widget?.kind ?? DEFAULT_WIDGET_KIND,
    });
    protected readonly name = linkedSignal<WidgetEditorSource, string>({
        source: this.source,
        computation: ({ widget }) =>
            widget?.metadata.name ??
            getWidgetKindCatalogEntry(DEFAULT_WIDGET_KIND).defaultName,
    });
    protected readonly description = linkedSignal<WidgetEditorSource, string>({
        source: this.source,
        computation: ({ widget }) =>
            widget?.metadata.description ??
            getWidgetKindCatalogEntry(DEFAULT_WIDGET_KIND).defaultDescription,
    });
    protected readonly tagsText = linkedSignal<WidgetEditorSource, string>({
        source: this.source,
        computation: ({ widget }) =>
            (
                widget?.metadata.tags ??
                getWidgetKindCatalogEntry(DEFAULT_WIDGET_KIND).defaultTags
            ).join(", "),
    });
    protected readonly colsText = linkedSignal<WidgetEditorSource, string>({
        source: this.source,
        computation: ({ widget }) =>
            String(widget?.layout.cols ?? WIDGET_DEFAULT_COLS),
    });
    protected readonly rowsText = linkedSignal<WidgetEditorSource, string>({
        source: this.source,
        computation: ({ widget }) =>
            String(widget?.layout.rows ?? WIDGET_DEFAULT_ROWS),
    });
    protected readonly uuid = linkedSignal<WidgetEditorSource, string>({
        source: this.source,
        computation: ({ widget }) =>
            widget?.metadata.uuid ?? createWidgetUuid(),
    });

    protected readonly tags = computed(() => parseTags(this.tagsText()));
    private readonly parsedSize = computed(() => ({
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
    }));
    private readonly attempted = signal(false);

    protected readonly nameError = computed(() => {
        if (!this.attempted()) {
            return undefined;
        }
        return this.name().trim().length === 0 ? "Name is required" : undefined;
    });
    protected readonly colsError = computed(() => {
        if (!this.attempted() || this.parsedSize().cols !== undefined) {
            return undefined;
        }
        return `Enter a whole number from ${WIDGET_MIN_COLS} to ${WIDGET_MAX_COLS}`;
    });
    protected readonly rowsError = computed(() => {
        if (!this.attempted() || this.parsedSize().rows !== undefined) {
            return undefined;
        }
        return `Enter a whole number from ${WIDGET_MIN_ROWS} to ${WIDGET_MAX_ROWS}`;
    });
    private readonly isValid = computed(
        () =>
            this.name().trim().length > 0 &&
            this.parsedSize().cols !== undefined &&
            this.parsedSize().rows !== undefined,
    );

    protected onOpenChange(open: boolean): void {
        this.open.set(open);
        if (!open) {
            this.attempted.set(false);
        }
    }

    protected onKindChange(value: DsSelectValue): void {
        if (typeof value !== "string") {
            return;
        }
        const nextEntry = WIDGET_KIND_LIST.find(
            (entry) => entry.kind === value,
        );
        if (!nextEntry) {
            return;
        }
        const previousEntry = getWidgetKindCatalogEntry(this.kind());
        this.kind.set(nextEntry.kind);
        if (this.isEdit()) {
            return;
        }
        if (this.name().trim() === previousEntry.defaultName) {
            this.name.set(nextEntry.defaultName);
        }
        if (this.description().trim() === previousEntry.defaultDescription) {
            this.description.set(nextEntry.defaultDescription);
        }
        if (this.tagsText().trim() === previousEntry.defaultTags.join(", ")) {
            this.tagsText.set(nextEntry.defaultTags.join(", "));
        }
        if (this.colsText() === String(previousEntry.defaultCols)) {
            this.colsText.set(String(nextEntry.defaultCols));
        }
        if (this.rowsText() === String(previousEntry.defaultRows)) {
            this.rowsText.set(String(nextEntry.defaultRows));
        }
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
        this.saved.emit({
            kind: this.kind(),
            metadata: {
                uuid: this.uuid(),
                name: this.name().trim(),
                description: this.description().trim(),
                tags: this.tags(),
            },
            size: { cols, rows },
        });
        this.open.set(false);
    }

    protected onCancel(): void {
        this.open.set(false);
    }
}
