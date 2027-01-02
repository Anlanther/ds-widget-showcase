import {
    Component,
    computed,
    input,
    linkedSignal,
    output,
    signal,
} from "@angular/core";
import { DsInput, DsSelect } from "@design-system/forms";
import type { DsSelectValue } from "@design-system/forms";
import { DsInline } from "@design-system/layout";
import { DsDialog, DsDialogFooter } from "@design-system/overlays";
import { DsButton, DsIconButton } from "@design-system/ui";
import {
    defaultWkSavedViewName,
    normalizeWkSavedViewName,
    validateWkSavedViewName,
    WK_SAVED_VIEWS_DEFAULT_COPY,
    WK_SAVED_VIEWS_DEFAULT_LIMITS,
} from "./saved-views.models";
import type {
    WkSavedView,
    WkSavedViewNameError,
    WkSavedViewsCopy,
} from "./saved-views.models";

@Component({
    selector: "wk-saved-views",
    imports: [
        DsButton,
        DsDialog,
        DsDialogFooter,
        DsIconButton,
        DsInline,
        DsInput,
        DsSelect,
    ],
    templateUrl: "./wk-saved-views.html",
    styleUrl: "./wk-saved-views.scss",
})
export class WkSavedViews {
    readonly views = input.required<readonly WkSavedView[]>();
    readonly activeViewId = input<string | null>(null);
    readonly dirty = input<boolean>(false);
    readonly canCreate = input<boolean>(true);
    readonly canUpdate = input<boolean>(true);
    readonly canDelete = input<boolean>(true);
    readonly atLimit = input<boolean>(false);
    readonly nameMaxLength = input<number>(
        WK_SAVED_VIEWS_DEFAULT_LIMITS.nameMaxLength,
    );
    readonly defaultNamePrefix = input<string>("View");
    readonly copy = input<WkSavedViewsCopy>(WK_SAVED_VIEWS_DEFAULT_COPY);
    readonly testIdPrefix = input<string>("wk-saved-views");

    readonly create = output<string>();
    readonly update = output<void>();
    readonly remove = output<string>();
    readonly activate = output<string | null>();

    protected readonly ids = computed(() => {
        const prefix = this.testIdPrefix();
        return {
            controls: `${prefix}-controls`,
            select: `${prefix}-select`,
            save: `${prefix}-save`,
            update: `${prefix}-update`,
            delete: `${prefix}-delete`,
            dirty: `${prefix}-dirty`,
            limit: `${prefix}-limit`,
            createDialog: `${prefix}-create-dialog`,
            name: `${prefix}-name`,
            createCancel: `${prefix}-create-cancel`,
            createConfirm: `${prefix}-create-confirm`,
            deleteDialog: `${prefix}-delete-dialog`,
            deleteCancel: `${prefix}-delete-cancel`,
            deleteConfirm: `${prefix}-delete-confirm`,
            switchDialog: `${prefix}-switch-dialog`,
            switchCancel: `${prefix}-switch-cancel`,
            switchConfirm: `${prefix}-switch-confirm`,
        };
    });
    protected readonly selectedValue = linkedSignal<
        string | null,
        string | null
    >({
        source: () => this.activeViewId(),
        computation: (activeViewId) => activeViewId ?? null,
        debugName: "wkSavedViews.selectedValue",
    });
    protected readonly options = computed(() =>
        this.views().map((view) => ({
            value: view.id,
            label: view.name,
        })),
    );
    protected readonly activeView = computed<WkSavedView | null>(
        () =>
            this.views().find((view) => view.id === this.activeViewId()) ??
            null,
    );
    protected readonly canSave = computed(
        () => this.canCreate() && !this.atLimit(),
    );
    protected readonly canUpdateNow = computed(
        () =>
            this.canUpdate() &&
            this.dirty() &&
            this.activeViewId() !== null,
    );
    protected readonly canDeleteNow = computed(
        () => this.canDelete() && this.activeView() !== null,
    );

    protected readonly createOpen = signal(false, {
        debugName: "wkSavedViews.createOpen",
    });
    protected readonly createName = signal("", {
        debugName: "wkSavedViews.createName",
    });
    protected readonly createError = signal<string | null>(null, {
        debugName: "wkSavedViews.createError",
    });
    protected readonly deleteTarget = signal<WkSavedView | null>(null, {
        debugName: "wkSavedViews.deleteTarget",
    });
    protected readonly pendingSwitch = signal<string | null | undefined>(
        undefined,
        { debugName: "wkSavedViews.pendingSwitch" },
    );

    protected onSnapshotChange(value: DsSelectValue): void {
        const target =
            typeof value === "string" && value.length > 0 ? value : null;
        if (target === this.activeViewId()) {
            this.selectedValue.set(this.activeViewId());
            return;
        }
        if (this.dirty()) {
            this.pendingSwitch.set(target);
            this.selectedValue.set(target);
            return;
        }
        this.selectedValue.set(target);
        this.activate.emit(target);
    }

    protected onSwitchOpenChange(open: boolean): void {
        if (!open) {
            this.cancelSwitch();
        }
    }

    protected confirmSwitch(): void {
        const target = this.pendingSwitch();
        this.pendingSwitch.set(undefined);
        if (target !== undefined) {
            this.selectedValue.set(target);
            this.activate.emit(target);
        }
    }

    protected cancelSwitch(): void {
        this.pendingSwitch.set(undefined);
        this.selectedValue.set(this.activeViewId());
    }

    protected openCreate(): void {
        if (!this.canSave()) {
            return;
        }
        this.createName.set(
            defaultWkSavedViewName(this.views(), this.defaultNamePrefix()),
        );
        this.createError.set(null);
        this.createOpen.set(true);
    }

    protected onCreateOpenChange(open: boolean): void {
        if (!open) {
            this.cancelCreate();
        }
    }

    protected onNameChange(value: string): void {
        this.createName.set(value);
        if (this.createError()) {
            this.createError.set(null);
        }
    }

    protected confirmCreate(): void {
        const name = normalizeWkSavedViewName(this.createName());
        const error = this.atLimit()
            ? "limit"
            : validateWkSavedViewName(name, this.views(), {
                  nameMaxLength: this.nameMaxLength(),
              });
        if (error) {
            this.createError.set(this.nameErrorLabel(error));
            return;
        }
        this.createOpen.set(false);
        this.createError.set(null);
        this.create.emit(name);
    }

    protected cancelCreate(): void {
        this.createOpen.set(false);
        this.createError.set(null);
    }

    protected onUpdate(): void {
        if (this.canUpdateNow()) {
            this.update.emit();
        }
    }

    protected openDelete(): void {
        if (!this.canDeleteNow()) {
            return;
        }
        const target = this.activeView();
        if (target) {
            this.deleteTarget.set(target);
        }
    }

    protected onDeleteOpenChange(open: boolean): void {
        if (!open) {
            this.cancelDelete();
        }
    }

    protected confirmDelete(): void {
        const target = this.deleteTarget();
        this.deleteTarget.set(null);
        if (target) {
            this.remove.emit(target.id);
        }
    }

    protected cancelDelete(): void {
        this.deleteTarget.set(null);
    }

    private nameErrorLabel(error: WkSavedViewNameError): string {
        const copy = this.copy();
        switch (error) {
            case "required":
                return copy.nameRequiredError;
            case "tooLong":
                return copy.nameTooLongError;
            case "duplicate":
                return copy.nameDuplicateError;
            case "limit":
                return copy.limitReachedError;
        }
    }
}
