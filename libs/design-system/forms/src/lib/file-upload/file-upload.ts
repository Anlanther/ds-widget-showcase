import {
    Component,
    ElementRef,
    computed,
    forwardRef,
    input,
    model,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DsSize } from "@design-system/tokens";
import { DsIcon, DsSpinner } from "@design-system/ui";

export type DsFileUploadRejectReason = "accept" | "maxSize" | "maxFiles";

export interface DsFileUploadRejection {
    readonly file: File;
    readonly reason: DsFileUploadRejectReason;
}

let nextFileUploadId = 0;

function formatFileSize(bytes: number): string {
    if (!Number.isFinite(bytes) || bytes < 0) {
        return "";
    }
    if (bytes < 1024) {
        return `${bytes} B`;
    }
    const units = ["KB", "MB", "GB", "TB"];
    let value = bytes / 1024;
    let unitIndex = 0;
    while (value >= 1024 && unitIndex < units.length - 1) {
        value /= 1024;
        unitIndex += 1;
    }
    const rounded = value >= 10 ? value.toFixed(0) : value.toFixed(1);
    return `${rounded} ${units[unitIndex]}`;
}

@Component({
    selector: "ds-file-upload",
    imports: [DsIcon, DsSpinner],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsFileUpload),
            multi: true,
        },
    ],
    templateUrl: "./file-upload.html",
    styleUrl: "./file-upload.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsFileUpload implements ControlValueAccessor {
    private readonly inputRef =
        viewChild<ElementRef<HTMLInputElement>>("inputEl");
    private readonly fallbackId = `ds-file-upload-${++nextFileUploadId}`;
    private readonly formDisabled = signal(false);
    private readonly rejectionMessage = signal<string | undefined>(undefined);
    private dragDepth = 0;
    private onChange: (value: readonly File[]) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    readonly label = input<string | undefined>(undefined);
    readonly hint = input<string | undefined>(undefined);
    readonly error = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly name = input<string | undefined>(undefined);
    readonly id = input<string | undefined>(undefined);
    readonly accept = input<string | undefined>(undefined);
    readonly multiple = input<boolean>(false);
    readonly maxSize = input<number | undefined>(undefined);
    readonly maxFiles = input<number | undefined>(undefined);
    readonly size = input<DsSize | undefined>(undefined);
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly required = input<boolean>(false);
    readonly invalid = input<boolean>(false);
    readonly loading = input<boolean>(false);
    readonly dropLabel = input<string>("Drag and drop files here");
    readonly browseLabel = input<string>("Browse files");
    readonly dropHint = input<string | undefined>(undefined);
    readonly loadingLabel = input<string>("Uploading");
    readonly fileListLabel = input<string>("Selected files");
    readonly removeLabel = input<string>("Remove");
    readonly value = model<readonly File[]>([]);

    readonly changed = output<readonly File[]>();
    readonly added = output<readonly File[]>();
    readonly removed = output<File>();
    readonly rejected = output<readonly DsFileUploadRejection[]>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly isDragging = signal(false);

    protected readonly inputId = computed(
        () => this.id() ?? `${this.fallbackId}-input`,
    );
    protected readonly labelId = computed(() => `${this.fallbackId}-label`);
    protected readonly hintId = computed(() => `${this.fallbackId}-hint`);
    protected readonly errorId = computed(() => `${this.fallbackId}-error`);
    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
    );
    protected readonly isInteractive = computed(
        () =>
            !this.isDisabled() && !this.readonly() && !this.loading(),
    );
    protected readonly displayError = computed(
        () => this.error() ?? this.rejectionMessage(),
    );
    protected readonly isInvalid = computed(
        () => Boolean(this.displayError()) || this.invalid(),
    );
    protected readonly describedBy = computed(() => {
        if (this.displayError()) {
            return this.errorId();
        }
        if (this.hint()) {
            return this.hintId();
        }
        return null;
    });

    writeValue(value: unknown): void {
        this.value.set(this.normalizeFiles(value));
    }

    registerOnChange(fn: (value: readonly File[]) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected formatSize(size: number): string {
        return formatFileSize(size);
    }

    protected onFileInputChange(event: Event): void {
        const target = event.target as HTMLInputElement;
        const files = target.files ? Array.from(target.files) : [];
        this.handleFiles(files);
        target.value = "";
    }

    protected onDragEnter(event: DragEvent): void {
        if (!this.isInteractive()) {
            return;
        }
        event.preventDefault();
        this.dragDepth += 1;
        this.isDragging.set(true);
    }

    protected onDragOver(event: DragEvent): void {
        if (!this.isInteractive()) {
            return;
        }
        event.preventDefault();
        if (event.dataTransfer) {
            event.dataTransfer.dropEffect = "copy";
        }
    }

    protected onDragLeave(): void {
        if (!this.isInteractive()) {
            return;
        }
        this.dragDepth = Math.max(0, this.dragDepth - 1);
        if (this.dragDepth === 0) {
            this.isDragging.set(false);
        }
    }

    protected onDrop(event: DragEvent): void {
        event.preventDefault();
        this.dragDepth = 0;
        this.isDragging.set(false);
        if (!this.isInteractive()) {
            return;
        }
        const files = event.dataTransfer?.files
            ? Array.from(event.dataTransfer.files)
            : [];
        this.handleFiles(files);
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }

    protected removeFile(file: File): void {
        if (!this.isInteractive()) {
            return;
        }
        const next = this.value().filter((item) => item !== file);
        this.rejectionMessage.set(undefined);
        this.commit(next);
        this.removed.emit(file);
        this.inputRef()?.nativeElement.focus();
    }

    private handleFiles(files: readonly File[]): void {
        if (!this.isInteractive() || files.length === 0) {
            return;
        }
        const multiple = this.multiple();
        const current = this.value();
        const accepted: File[] = [];
        const rejected: DsFileUploadRejection[] = [];
        const maxFiles = multiple
            ? (this.maxFiles() ?? Number.POSITIVE_INFINITY)
            : 1;
        const capacity = Math.max(
            0,
            maxFiles - (multiple ? current.length : 0),
        );
        const maxSize = this.maxSize();

        for (const file of files) {
            if (!this.matchesAccept(file)) {
                rejected.push({ file, reason: "accept" });
                continue;
            }
            if (maxSize !== undefined && file.size > maxSize) {
                rejected.push({ file, reason: "maxSize" });
                continue;
            }
            if (accepted.length >= capacity) {
                rejected.push({ file, reason: "maxFiles" });
                continue;
            }
            accepted.push(file);
        }

        this.rejectionMessage.set(
            rejected.length > 0
                ? this.buildRejectionMessage(rejected)
                : undefined,
        );
        if (rejected.length > 0) {
            this.rejected.emit(rejected);
        }
        if (accepted.length === 0) {
            return;
        }

        const next = multiple ? [...current, ...accepted] : [accepted[0]];
        this.commit(next);
        this.added.emit(accepted);
    }

    private matchesAccept(file: File): boolean {
        const accept = this.accept()?.trim();
        if (!accept) {
            return true;
        }
        const fileName = file.name.toLowerCase();
        const fileType = file.type.toLowerCase();
        return accept
            .split(",")
            .map((token) => token.trim().toLowerCase())
            .filter(Boolean)
            .some((token) => {
                if (token.startsWith(".")) {
                    return fileName.endsWith(token);
                }
                if (token.endsWith("/*")) {
                    return fileType.startsWith(token.slice(0, -1));
                }
                return fileType === token;
            });
    }

    private buildRejectionMessage(
        rejections: readonly DsFileUploadRejection[],
    ): string {
        const first = rejections[0];
        let message: string;
        switch (first.reason) {
            case "accept":
                message = `"${first.file.name}" is not an accepted file type.`;
                break;
            case "maxSize":
                message = `"${first.file.name}" exceeds the maximum size of ${formatFileSize(this.maxSize() ?? 0)}.`;
                break;
            case "maxFiles": {
                const limit = this.multiple() ? (this.maxFiles() ?? 1) : 1;
                message = `You can select up to ${limit} ${limit === 1 ? "file" : "files"}.`;
                break;
            }
        }
        if (rejections.length > 1) {
            const remaining = rejections.length - 1;
            message += ` ${remaining} more ${remaining === 1 ? "file was" : "files were"} rejected.`;
        }
        return message;
    }

    private normalizeFiles(value: unknown): readonly File[] {
        if (value === null || value === undefined) {
            return [];
        }
        if (Array.isArray(value)) {
            return value.filter(
                (item): item is File =>
                    typeof File !== "undefined" && item instanceof File,
            );
        }
        if (typeof FileList !== "undefined" && value instanceof FileList) {
            return Array.from(value);
        }
        return [];
    }

    private commit(files: readonly File[]): void {
        const snapshot = [...files];
        this.value.set(snapshot);
        this.onChange(snapshot);
        this.onTouched();
        this.changed.emit(snapshot);
    }
}
