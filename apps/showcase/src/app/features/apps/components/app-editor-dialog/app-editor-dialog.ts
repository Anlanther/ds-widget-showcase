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
import type { DsCardIconTone } from "@design-system/ui";
import { DsInput, DsSelect } from "@design-system/forms";
import {
    DsGridList,
    DsGridTile,
    DsInline,
    DsStack,
} from "@design-system/layout";
import type { DsSelectValue } from "@design-system/forms";
import { DsDialog, DsDialogFooter } from "@design-system/overlays";
import {
    APP_DESCRIPTION_MAX_LENGTH,
    APP_NAME_MAX_LENGTH,
    CREATE_APP_DEFAULT_ICON,
    CREATE_APP_DEFAULT_ICON_TONE,
    CREATE_APP_ICON_OPTIONS,
    CREATE_APP_ICON_TONE_OPTIONS,
    isAppIconTone,
} from "../../constants/create-app.constants";
import { AccessEditorDialog } from "../../../access/components/access-editor-dialog/access-editor-dialog";
import { AccessPolicyStore } from "../../../../core/state/access-policy.store";
import type { AccessPolicyResource } from "../../../../core/state/access-policy.model";
import { AccessService } from "../../../../core/state/access.service";
import type { AppCategoryRegistry } from "../../models/app-category.model";
import type {
    AppEditorValue,
    CatalogApp,
} from "../../models/catalog-app.model";
import { AppCategoriesStore } from "../../state/app-categories/app-categories.store";

interface AppEditorSource {
    readonly open: boolean;
    readonly app: CatalogApp | undefined;
}

interface AppEditorCategorySource extends AppEditorSource {
    readonly registry: AppCategoryRegistry;
}

interface AccessEditorTarget {
    readonly appId: string;
    readonly workspaceKey?: string;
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

@Component({
    selector: "app-app-editor-dialog",
    imports: [
        AccessEditorDialog,
        DsDialog,
        DsDialogFooter,
        DsGridList,
        DsGridTile,
        DsInline,
        DsInput,
        DsSelect,
        DsBadge,
        DsButton,
        DsStack,
    ],
    templateUrl: "./app-editor-dialog.html",
    styleUrl: "./app-editor-dialog.scss",
})
export class AppEditorDialog {
    private readonly appCategories = inject(AppCategoriesStore);
    private readonly access = inject(AccessService);
    private readonly accessPolicies = inject(AccessPolicyStore);

    readonly open = model<boolean>(false);
    readonly app = input<CatalogApp | undefined>(undefined);
    readonly saved = output<AppEditorValue>();

    protected readonly canManageAccess = this.access.canManageAccess;
    protected readonly accessTarget = signal<AccessEditorTarget | undefined>(
        undefined,
        { debugName: "appEditorDialog.accessTarget" },
    );
    protected readonly appAccessLabel = computed(
        () =>
            this.policyLabel({
                kind: "app",
                appId: this.app()?.id ?? "",
            }),
        { debugName: "appEditorDialog.appAccessLabel" },
    );

    protected readonly categoryOptions = computed(
        () => this.appCategories.options(),
        { debugName: "appEditorDialog.categoryOptions" },
    );
    protected readonly iconOptions = CREATE_APP_ICON_OPTIONS;
    protected readonly iconToneOptions = CREATE_APP_ICON_TONE_OPTIONS;
    protected readonly nameMaxLength = APP_NAME_MAX_LENGTH;
    protected readonly descriptionMaxLength = APP_DESCRIPTION_MAX_LENGTH;

    private readonly source = computed<AppEditorSource>(
        () => ({
            open: this.open(),
            app: this.app(),
        }),
        { debugName: "appEditorDialog.source" },
    );
    private readonly categorySource = computed<AppEditorCategorySource>(
        () => ({
            open: this.open(),
            app: this.app(),
            registry: this.appCategories.registry(),
        }),
        { debugName: "appEditorDialog.categorySource" },
    );
    protected readonly isEditing = computed(() => this.app() !== undefined, {
        debugName: "appEditorDialog.isEditing",
    });
    protected readonly heading = computed(
        () => (this.isEditing() ? "Edit app" : "Create app"),
        { debugName: "appEditorDialog.heading" },
    );
    protected readonly description = computed(
        () =>
            this.isEditing()
                ? "Update the app details shown in the Directory and My apps views."
                : "Create an app in the shared catalog. Every app starts with one workspace.",
        { debugName: "appEditorDialog.description" },
    );
    protected readonly name = linkedSignal<AppEditorSource, string>({
        source: this.source,
        computation: ({ app }) => app?.name ?? "",
        debugName: "appEditorDialog.name",
    });
    protected readonly descriptionText = linkedSignal<AppEditorSource, string>({
        source: this.source,
        computation: ({ app }) => app?.description ?? "",
        debugName: "appEditorDialog.descriptionText",
    });
    protected readonly category = linkedSignal<AppEditorCategorySource, string>(
        {
            source: this.categorySource,
            computation: ({ app, registry }) =>
                this.appCategories.canonicalCategory(app?.category) ??
                registry.defaultCategory,
            debugName: "appEditorDialog.category",
        },
    );
    protected readonly tagsText = linkedSignal<AppEditorSource, string>({
        source: this.source,
        computation: ({ app }) => app?.tags.join(", ") ?? "",
        debugName: "appEditorDialog.tagsText",
    });
    protected readonly icon = linkedSignal<AppEditorSource, string>({
        source: this.source,
        computation: ({ app }) => app?.icon ?? CREATE_APP_DEFAULT_ICON,
        debugName: "appEditorDialog.icon",
    });
    protected readonly iconTone = linkedSignal<AppEditorSource, DsCardIconTone>(
        {
            source: this.source,
            computation: ({ app }) =>
                app?.iconTone ?? CREATE_APP_DEFAULT_ICON_TONE,
            debugName: "appEditorDialog.iconTone",
        },
    );
    private readonly attempted = linkedSignal<AppEditorSource, boolean>({
        source: this.source,
        computation: () => false,
        debugName: "appEditorDialog.attempted",
    });

    protected readonly tags = computed(() => parseTags(this.tagsText()), {
        debugName: "appEditorDialog.tags",
    });
    protected readonly nameError = computed(
        () => {
            if (!this.attempted()) {
                return undefined;
            }
            const length = this.name().trim().length;
            if (length === 0) {
                return "Name is required";
            }
            if (length > APP_NAME_MAX_LENGTH) {
                return `Name must be ${APP_NAME_MAX_LENGTH} characters or fewer`;
            }
            return undefined;
        },
        { debugName: "appEditorDialog.nameError" },
    );
    protected readonly descriptionError = computed(
        () => {
            if (!this.attempted()) {
                return undefined;
            }
            return this.descriptionText().trim().length >
                APP_DESCRIPTION_MAX_LENGTH
                ? `Description must be ${APP_DESCRIPTION_MAX_LENGTH} characters or fewer`
                : undefined;
        },
        { debugName: "appEditorDialog.descriptionError" },
    );
    private readonly isValid = computed(
        () => {
            const nameLength = this.name().trim().length;
            const descriptionLength = this.descriptionText().trim().length;
            return (
                nameLength > 0 &&
                nameLength <= APP_NAME_MAX_LENGTH &&
                descriptionLength <= APP_DESCRIPTION_MAX_LENGTH &&
                this.icon().length > 0 &&
                this.appCategories.isCategory(this.category())
            );
        },
        { debugName: "appEditorDialog.isValid" },
    );

    protected onOpenChange(open: boolean): void {
        this.open.set(open);
        if (!open) {
            this.accessTarget.set(undefined);
        }
    }

    protected workspaceAccessLabel(workspaceKey: string): string {
        const app = this.app();
        if (!app) {
            return "Visible";
        }
        return this.policyLabel({
            kind: "workspace",
            appId: app.id,
            workspaceKey,
        });
    }

    protected openAppAccess(): void {
        const app = this.app();
        if (!app || !this.canManageAccess()) {
            return;
        }
        this.accessTarget.set({ appId: app.id });
    }

    protected openWorkspaceAccess(workspaceKey: string): void {
        const app = this.app();
        if (!app || !this.canManageAccess()) {
            return;
        }
        this.accessTarget.set({ appId: app.id, workspaceKey });
    }

    protected closeAccessEditor(open: boolean): void {
        if (!open) {
            this.accessTarget.set(undefined);
        }
    }

    private policyLabel(resource: AccessPolicyResource): string {
        const policy = this.accessPolicies.policyFor(resource);
        if (!policy) {
            return "Visible";
        }
        if (policy.visibleTo) {
            return "Restricted audience";
        }
        const levels = [...new Set(policy.rules.map((rule) => rule.level))];
        return levels.length > 0 ? levels.join(", ") : "Visible";
    }

    protected onCategoryChange(value: DsSelectValue): void {
        const category = this.appCategories.canonicalCategory(value);
        if (category) {
            this.category.set(category);
        }
    }

    protected onIconChange(value: DsSelectValue): void {
        if (typeof value === "string" && value.length > 0) {
            this.icon.set(value);
        }
    }

    protected onIconToneChange(value: DsSelectValue): void {
        if (isAppIconTone(value)) {
            this.iconTone.set(value);
        }
    }

    protected onSave(): void {
        this.attempted.set(true);
        if (!this.isValid()) {
            return;
        }
        this.saved.emit({
            name: this.name().trim(),
            description: this.descriptionText().trim(),
            category:
                this.appCategories.canonicalCategory(this.category()) ??
                this.appCategories.defaultCategory(),
            tags: this.tags(),
            icon: this.icon(),
            iconTone: this.iconTone(),
        });
        this.open.set(false);
    }

    protected onCancel(): void {
        this.open.set(false);
    }
}
