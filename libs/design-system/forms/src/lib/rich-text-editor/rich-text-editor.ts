import {
    Component,
    computed,
    forwardRef,
    input,
    model,
    output,
    signal,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DsSize } from "@design-system/tokens";
import { DsRichTextEditorSurface } from "./components/rich-text-editor-surface/rich-text-editor-surface";
import type {
    DsRichTextCommand,
    DsRichTextEditorChange,
    DsRichTextEditorFormat,
} from "./rich-text-editor.types";
import { DEFAULT_RICH_TEXT_COMMANDS } from "./constants/rich-text-editor.constants";
import { normalizeRichTextValue } from "./utils/content.utils";

let nextRichTextEditorId = 0;

@Component({
    selector: "ds-rich-text-editor",
    imports: [DsRichTextEditorSurface],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsRichTextEditor),
            multi: true,
        },
    ],
    templateUrl: "./rich-text-editor.html",
    styleUrl: "./rich-text-editor.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsRichTextEditor implements ControlValueAccessor {
    private readonly fallbackId = `ds-rich-text-editor-${++nextRichTextEditorId}`;
    private readonly formDisabled = signal(false);
    private onChange: (value: string) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    readonly value = model<string>("");
    readonly format = input<DsRichTextEditorFormat>("html");
    readonly commands = input<readonly DsRichTextCommand[]>(
        DEFAULT_RICH_TEXT_COMMANDS,
    );
    readonly label = input<string | undefined>(undefined);
    readonly hint = input<string | undefined>(undefined);
    readonly error = input<string | undefined>(undefined);
    readonly placeholder = input<string>("Start writing...");
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly required = input<boolean>(false);
    readonly invalid = input<boolean>(false);
    readonly size = input<DsSize | undefined>(undefined);
    readonly id = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly showToolbar = input<boolean>(true);
    readonly showSource = input<boolean>(false);
    readonly showCounts = input<boolean>(true);

    readonly changed = output<DsRichTextEditorChange>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly editorId = computed(
        () => this.id() ?? `${this.fallbackId}-editor`,
    );
    protected readonly labelId = `${this.fallbackId}-label`;
    protected readonly hintId = `${this.fallbackId}-hint`;
    protected readonly errorId = `${this.fallbackId}-error`;
    protected readonly linkInputId = `${this.fallbackId}-link`;
    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
    );
    protected readonly isInvalid = computed(
        () => Boolean(this.error()) || this.invalid(),
    );

    writeValue(value: unknown): void {
        this.value.set(normalizeRichTextValue(value, this.format()));
    }

    registerOnChange(fn: (value: string) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected onValueChange(value: string): void {
        this.value.set(value);
    }

    protected onChanged(change: DsRichTextEditorChange): void {
        this.onChange(change.value);
        this.onTouched();
        this.changed.emit(change);
    }

    protected onFocused(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onBlurred(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }
}
