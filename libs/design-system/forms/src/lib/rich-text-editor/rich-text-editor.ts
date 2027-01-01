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

/** Contenteditable rich text control with HTML and Markdown formats. */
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

    /** Value in the configured format; supports two-way binding and Angular forms. */
    readonly value = model<string>("");
    /** Controls the representation accepted and emitted by value. */
    readonly format = input<DsRichTextEditorFormat>("html");
    /** Controls which toolbar commands render. */
    readonly commands = input<readonly DsRichTextCommand[]>(
        DEFAULT_RICH_TEXT_COMMANDS,
    );
    /** Visible label and accessible name source. */
    readonly label = input<string | undefined>(undefined);
    /** Helper text; linked with aria-describedby when no error is present. */
    readonly hint = input<string | undefined>(undefined);
    /** Error text; marks the control invalid and takes aria-describedby precedence. */
    readonly error = input<string | undefined>(undefined);
    /** Empty-state placeholder. */
    readonly placeholder = input<string>("Start writing...");
    /** Blocks editing and toolbar actions. */
    readonly disabled = input<boolean>(false);
    /** Makes the content non-editable and blocks commands. */
    readonly readonly = input<boolean>(false);
    /** Shows a visual asterisk and sets aria-required. */
    readonly required = input<boolean>(false);
    /** Applies invalid styling and aria-invalid state. */
    readonly invalid = input<boolean>(false);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Editor id; generated when omitted. */
    readonly id = input<string | undefined>(undefined);
    /** Fallback accessible name when no visible label is provided. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Renders the formatting toolbar. */
    readonly showToolbar = input<boolean>(true);
    /** Renders the HTML source view toggle and source panel. */
    readonly showSource = input<boolean>(false);
    /** Renders word and character counts in the footer. */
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
