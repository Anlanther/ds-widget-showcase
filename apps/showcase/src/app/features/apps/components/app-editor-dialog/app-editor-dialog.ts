import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
    model,
    output,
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
    CREATE_APP_DEFAULT_ICON,
    CREATE_APP_DEFAULT_ICON_TONE,
    CREATE_APP_ICON_OPTIONS,
    CREATE_APP_ICON_TONE_OPTIONS,
    isAppIconTone,
} from "../../constants/create-app.constants";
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

    readonly open = model<boolean>(false);
    readonly app = input<CatalogApp | undefined>(undefined);
    readonly saved = output<AppEditorValue>();

    protected readonly categoryOptions = computed(
        () => this.appCategories.options(),
        { debugName: "appEditorDialog.categoryOptions" },
    );
    protected readonly iconOptions = CREATE_APP_ICON_OPTIONS;
    protected readonly iconToneOptions = CREATE_APP_ICON_TONE_OPTIONS;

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
                ? "Update the app details shown in the directory and My Apps."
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
            return this.name().trim().length === 0
                ? "Name is required"
                : undefined;
        },
        { debugName: "appEditorDialog.nameError" },
    );
    private readonly isValid = computed(
        () =>
            this.name().trim().length > 0 &&
            this.icon().length > 0 &&
            this.appCategories.isCategory(this.category()),
        { debugName: "appEditorDialog.isValid" },
    );

    protected onOpenChange(open: boolean): void {
        this.open.set(open);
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
