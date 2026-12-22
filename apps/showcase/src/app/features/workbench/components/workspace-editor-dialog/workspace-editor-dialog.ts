import {
    Component,
    computed,
    input,
    linkedSignal,
    model,
    output,
} from "@angular/core";
import { DsButton } from "@design-system/ui";
import { DsInput, DsSelect } from "@design-system/forms";
import { DsGridList, DsGridTile, DsStack } from "@design-system/layout";
import type { DsSelectValue } from "@design-system/forms";
import { DsDialog, DsDialogFooter } from "@design-system/overlays";
import {
    WORKSPACE_BADGE_VARIANT_OPTIONS,
    WORKSPACE_DEFAULT_BADGE_VARIANT,
    WORKSPACE_DEFAULT_ICON,
    WORKSPACE_ICON_OPTIONS,
    isWorkspaceBadgeVariant,
} from "../../constants/workspace-editor.constants";
import type {
    WorkspaceConfig,
    WorkspaceMetadata,
} from "../../models/workbench.model";

interface WorkspaceEditorSource {
    readonly open: boolean;
    readonly workspace: WorkspaceConfig | undefined;
}

@Component({
    selector: "app-workspace-editor-dialog",
    imports: [
        DsDialog,
        DsDialogFooter,
        DsGridList,
        DsGridTile,
        DsInput,
        DsSelect,
        DsButton,
        DsStack,
    ],
    templateUrl: "./workspace-editor-dialog.html",
    styleUrl: "./workspace-editor-dialog.scss",
})
export class WorkspaceEditorDialog {
    readonly open = model<boolean>(false);
    readonly workspace = input<WorkspaceConfig | undefined>(undefined);
    readonly saved = output<WorkspaceMetadata>();

    protected readonly iconOptions = WORKSPACE_ICON_OPTIONS;
    protected readonly badgeVariantOptions = WORKSPACE_BADGE_VARIANT_OPTIONS;
    protected readonly isEditing = computed(
        () => this.workspace() !== undefined,
        { debugName: "workspaceEditorDialog.isEditing" },
    );
    protected readonly heading = computed(
        () => (this.isEditing() ? "Edit workspace" : "Add workspace"),
        { debugName: "workspaceEditorDialog.heading" },
    );
    protected readonly dialogDescription = computed(
        () =>
            this.isEditing()
                ? "Update the workspace name, icon, description, and badge shown in the sidebar."
                : "Add a workspace to this app. It starts empty and appears in the sidebar for every user.",
        { debugName: "workspaceEditorDialog.dialogDescription" },
    );

    private readonly source = computed<WorkspaceEditorSource>(
        () => ({
            open: this.open(),
            workspace: this.workspace(),
        }),
        { debugName: "workspaceEditorDialog.source" },
    );
    protected readonly name = linkedSignal<WorkspaceEditorSource, string>({
        source: this.source,
        computation: ({ workspace }) => workspace?.label ?? "",
        debugName: "workspaceEditorDialog.name",
    });
    protected readonly description = linkedSignal<
        WorkspaceEditorSource,
        string
    >({
        source: this.source,
        computation: ({ workspace }) => workspace?.description ?? "",
        debugName: "workspaceEditorDialog.description",
    });
    protected readonly icon = linkedSignal<WorkspaceEditorSource, string>({
        source: this.source,
        computation: ({ workspace }) =>
            workspace?.icon ?? WORKSPACE_DEFAULT_ICON,
        debugName: "workspaceEditorDialog.icon",
    });
    protected readonly badgeText = linkedSignal<WorkspaceEditorSource, string>({
        source: this.source,
        computation: ({ workspace }) => workspace?.badge ?? "",
        debugName: "workspaceEditorDialog.badgeText",
    });
    protected readonly badgeVariant = linkedSignal<
        WorkspaceEditorSource,
        string | null
    >({
        source: this.source,
        computation: ({ workspace }) => workspace?.badgeVariant ?? null,
        debugName: "workspaceEditorDialog.badgeVariant",
    });
    private readonly attempted = linkedSignal<WorkspaceEditorSource, boolean>({
        source: this.source,
        computation: () => false,
        debugName: "workspaceEditorDialog.attempted",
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
        { debugName: "workspaceEditorDialog.nameError" },
    );
    private readonly isValid = computed(
        () => this.name().trim().length > 0 && this.icon().trim().length > 0,
        { debugName: "workspaceEditorDialog.isValid" },
    );

    protected onOpenChange(open: boolean): void {
        this.open.set(open);
    }

    protected onIconChange(value: DsSelectValue): void {
        if (typeof value === "string" && value.length > 0) {
            this.icon.set(value);
        }
    }

    protected onBadgeVariantChange(value: DsSelectValue): void {
        if (isWorkspaceBadgeVariant(value)) {
            this.badgeVariant.set(value);
            return;
        }
        this.badgeVariant.set(null);
    }

    protected onSave(): void {
        this.attempted.set(true);
        if (!this.isValid()) {
            return;
        }
        const badge = this.badgeText().trim();
        const metadata: WorkspaceMetadata = {
            label: this.name().trim(),
            icon: this.icon(),
            description: this.description().trim(),
        };
        if (badge) {
            const variant = this.badgeVariant();
            this.saved.emit({
                ...metadata,
                badge,
                badgeVariant: isWorkspaceBadgeVariant(variant)
                    ? variant
                    : WORKSPACE_DEFAULT_BADGE_VARIANT,
            });
        } else {
            this.saved.emit(metadata);
        }
        this.open.set(false);
    }

    protected onCancel(): void {
        this.open.set(false);
    }
}
