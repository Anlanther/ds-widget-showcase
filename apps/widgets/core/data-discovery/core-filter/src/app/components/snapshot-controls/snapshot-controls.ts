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
import { CORE_FILTER_SNAPSHOT_COPY } from "../../constants/core-filter-snapshots.constants";
import type { CoreFilterSnapshot } from "../../models/core-filter-snapshot.model";
import {
    defaultCoreFilterSnapshotName,
    normalizeCoreFilterSnapshotName,
    validateCoreFilterSnapshotCreation,
} from "../../state/core-filter-snapshots";
import type { CoreFilterSnapshotNameError } from "../../state/core-filter-snapshots";

@Component({
    selector: "app-core-filter-snapshots",
    imports: [
        DsButton,
        DsDialog,
        DsDialogFooter,
        DsIconButton,
        DsInline,
        DsInput,
        DsSelect,
    ],
    templateUrl: "./snapshot-controls.html",
    styleUrl: "./snapshot-controls.scss",
    host: {
        "data-test": "cfilter-snapshots",
    },
})
export class CoreFilterSnapshots {
    readonly snapshots = input.required<readonly CoreFilterSnapshot[]>();
    readonly activeSnapshotId = input<string | null>(null);
    readonly dirty = input<boolean>(false);
    readonly canCreate = input<boolean>(true);
    readonly canUpdate = input<boolean>(true);
    readonly canDelete = input<boolean>(true);
    readonly atLimit = input<boolean>(false);

    readonly create = output<string>();
    readonly update = output<void>();
    readonly remove = output<string>();
    readonly activate = output<string | null>();

    protected readonly copy = CORE_FILTER_SNAPSHOT_COPY;
    protected readonly selectedValue = linkedSignal<
        string | null,
        string | null
    >({
        source: () => this.activeSnapshotId(),
        computation: (activeSnapshotId) => activeSnapshotId ?? null,
        debugName: "coreFilterSnapshots.selectedValue",
    });
    protected readonly options = computed(() =>
        this.snapshots().map((snapshot) => ({
            value: snapshot.id,
            label: snapshot.name,
        })),
    );
    protected readonly activeSnapshot = computed<CoreFilterSnapshot | null>(
        () =>
            this.snapshots().find(
                (snapshot) => snapshot.id === this.activeSnapshotId(),
            ) ?? null,
    );
    protected readonly canSave = computed(
        () => this.canCreate() && !this.atLimit(),
    );
    protected readonly canUpdateNow = computed(
        () =>
            this.canUpdate() &&
            this.dirty() &&
            this.activeSnapshotId() !== null,
    );
    protected readonly canDeleteNow = computed(
        () => this.canDelete() && this.activeSnapshot() !== null,
    );

    protected readonly createOpen = signal(false, {
        debugName: "coreFilterSnapshots.createOpen",
    });
    protected readonly createName = signal("", {
        debugName: "coreFilterSnapshots.createName",
    });
    protected readonly createError = signal<string | null>(null, {
        debugName: "coreFilterSnapshots.createError",
    });
    protected readonly deleteTarget = signal<CoreFilterSnapshot | null>(null, {
        debugName: "coreFilterSnapshots.deleteTarget",
    });
    protected readonly pendingSwitch = signal<string | null | undefined>(
        undefined,
        { debugName: "coreFilterSnapshots.pendingSwitch" },
    );

    protected onSnapshotChange(value: DsSelectValue): void {
        const target =
            typeof value === "string" && value.length > 0 ? value : null;
        if (target === this.activeSnapshotId()) {
            this.selectedValue.set(this.activeSnapshotId());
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
        this.selectedValue.set(this.activeSnapshotId());
    }

    protected openCreate(): void {
        if (!this.canSave()) {
            return;
        }
        this.createName.set(defaultCoreFilterSnapshotName(this.snapshots()));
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
        const name = normalizeCoreFilterSnapshotName(this.createName());
        const error = this.atLimit()
            ? "limit"
            : validateCoreFilterSnapshotCreation(name, this.snapshots());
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
        const target = this.activeSnapshot();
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

    private nameErrorLabel(error: CoreFilterSnapshotNameError): string {
        switch (error) {
            case "required":
                return this.copy.nameRequiredError;
            case "tooLong":
                return this.copy.nameTooLongError;
            case "duplicate":
                return this.copy.nameDuplicateError;
            case "limit":
                return this.copy.limitReachedError;
        }
    }
}
