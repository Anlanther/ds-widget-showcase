import {
    Component,
    computed,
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
    CREATE_APP_DEFAULT_CATEGORY,
    CREATE_APP_DEFAULT_ICON,
    CREATE_APP_DEFAULT_ICON_TONE,
    CREATE_APP_ICON_OPTIONS,
    CREATE_APP_ICON_TONE_OPTIONS,
    isAppIconTone,
} from "../../constants/create-app.constants";
import type { CreateAppValue } from "../../models/user-app.model";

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
    selector: "app-create-app-dialog",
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
    templateUrl: "./create-app-dialog.html",
    styleUrl: "./create-app-dialog.scss",
})
export class CreateAppDialog {
    readonly open = model<boolean>(false);
    readonly created = output<CreateAppValue>();

    protected readonly iconOptions = CREATE_APP_ICON_OPTIONS;
    protected readonly iconToneOptions = CREATE_APP_ICON_TONE_OPTIONS;

    protected readonly name = linkedSignal<boolean, string>({
        source: this.open,
        computation: () => "",
        debugName: "createAppDialog.name",
    });
    protected readonly description = linkedSignal<boolean, string>({
        source: this.open,
        computation: () => "",
        debugName: "createAppDialog.description",
    });
    protected readonly category = linkedSignal<boolean, string>({
        source: this.open,
        computation: () => CREATE_APP_DEFAULT_CATEGORY,
        debugName: "createAppDialog.category",
    });
    protected readonly tagsText = linkedSignal<boolean, string>({
        source: this.open,
        computation: () => "",
        debugName: "createAppDialog.tagsText",
    });
    protected readonly icon = linkedSignal<boolean, string>({
        source: this.open,
        computation: () => CREATE_APP_DEFAULT_ICON,
        debugName: "createAppDialog.icon",
    });
    protected readonly iconTone = linkedSignal<boolean, DsCardIconTone>({
        source: this.open,
        computation: () => CREATE_APP_DEFAULT_ICON_TONE,
        debugName: "createAppDialog.iconTone",
    });
    private readonly attempted = linkedSignal<boolean, boolean>({
        source: this.open,
        computation: () => false,
        debugName: "createAppDialog.attempted",
    });

    protected readonly tags = computed(() => parseTags(this.tagsText()), {
        debugName: "createAppDialog.tags",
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
        { debugName: "createAppDialog.nameError" },
    );
    private readonly isValid = computed(
        () => this.name().trim().length > 0 && this.icon().length > 0,
        { debugName: "createAppDialog.isValid" },
    );

    protected onOpenChange(open: boolean): void {
        this.open.set(open);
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
        this.created.emit({
            name: this.name().trim(),
            description: this.description().trim(),
            category: this.category().trim() || CREATE_APP_DEFAULT_CATEGORY,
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
