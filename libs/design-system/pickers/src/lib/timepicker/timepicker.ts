import {
    Component,
    DestroyRef,
    ElementRef,
    TemplateRef,
    computed,
    effect,
    forwardRef,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DateService } from "@date-service/date-service";
import { DsSize } from "@design-system/tokens";
import { DsButton, DsIcon } from "@design-system/ui";
import { DsOverlayRef, DsOverlayService } from "@design-system/overlays";

export type DsTimeHourCycle = "h23" | "h12";

interface DsParsedTime {
    readonly hour: number;
    readonly minute: number;
    readonly second: number;
}

function pad2(value: number): string {
    return String(value).padStart(2, "0");
}

function timeDateTime(hour: number, minute: number, second: number) {
    return DateService.parse(
        `1970-01-01T${pad2(hour)}:${pad2(minute)}:${pad2(second)}`,
        { zone: "UTC" },
    );
}

function parseTime(value: string | null): DsParsedTime {
    if (!value) {
        return { hour: 0, minute: 0, second: 0 };
    }
    const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
    if (!match) {
        return { hour: 0, minute: 0, second: 0 };
    }
    const hour = Math.min(23, Math.max(0, Number(match[1])));
    const minute = Math.min(59, Math.max(0, Number(match[2])));
    const second = Math.min(59, Math.max(0, Number(match[3] ?? "0")));
    const dt = timeDateTime(hour, minute, second);
    if (!dt.isValid) {
        return { hour: 0, minute: 0, second: 0 };
    }
    return { hour: dt.hour, minute: dt.minute, second: dt.second };
}

function formatTime(
    hour: number,
    minute: number,
    second: number,
    showSeconds: boolean,
): string {
    const dt = timeDateTime(hour, minute, second);
    if (!dt.isValid) {
        return "";
    }
    return DateService.format(dt, showSeconds ? "HH:mm:ss" : "HH:mm");
}

let nextTimepickerId = 0;

/** Form field time picker with a time selection dialog. */
@Component({
    selector: "ds-timepicker",
    imports: [DsButton, DsIcon],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsTimepicker),
            multi: true,
        },
    ],
    templateUrl: "./timepicker.html",
    styleUrl: "./timepicker.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsTimepicker implements ControlValueAccessor {
    private readonly overlayService = inject(DsOverlayService);
    private readonly fallbackId = `ds-timepicker-${++nextTimepickerId}`;
    private readonly controlRef =
        viewChild<ElementRef<HTMLDivElement>>("controlEl");
    private readonly triggerRef =
        viewChild<ElementRef<HTMLButtonElement>>("triggerEl");
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private readonly formDisabled = signal(false);
    private onChange: (value: string | null) => void = () => undefined;
    private onTouched: () => void = () => undefined;
    private overlayRef: DsOverlayRef | null = null;

    /** Selected time string; supports two-way binding and Angular forms. */
    readonly value = model<string | null>(null);
    /** Open state; supports two-way binding. */
    readonly open = model<boolean>(false);
    /** Visible label; shows an asterisk when required. */
    readonly label = input<string | undefined>(undefined);
    /** Helper text; linked with aria-describedby when no error is present. */
    readonly hint = input<string | undefined>(undefined);
    /** Error text; marks the control invalid and takes aria-describedby precedence. */
    readonly error = input<string | undefined>(undefined);
    /** Shown when the field is empty; default Select time. */
    readonly placeholder = input<string>("Select time");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Disables interaction with the component. */
    readonly disabled = input<boolean>(false);
    /** Marks the component read-only and blocks changes. */
    readonly readonly = input<boolean>(false);
    /** Marks the field as required and shows a visual asterisk. */
    readonly required = input<boolean>(false);
    /** Applies invalid styling and aria-invalid state. */
    readonly invalid = input<boolean>(false);
    /** Shows a clear control when a value is present and the control is interactive. */
    readonly clearable = input<boolean>(false);
    /** Native form field name or display name. */
    readonly name = input<string | undefined>(undefined);
    /** Element id; generated when omitted. */
    readonly id = input<string | undefined>(undefined);
    /** Accessible label fallback used when no visible label is provided. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Includes a seconds select and seconds in formatted values. */
    readonly showSeconds = input<boolean>(false);
    /** Displays a 12 or 24 hour time. */
    readonly hourCycle = input<DsTimeHourCycle>("h23");
    /** Visible and accessible label for the hour select. */
    readonly hourLabel = input<string>("Hour");
    /** Visible and accessible label for the minute select. */
    readonly minuteLabel = input<string>("Minute");
    /** Visible and accessible label for the second select. */
    readonly secondLabel = input<string>("Second");
    /** Accessible label for the time dialog. */
    readonly dialogLabel = input<string>("Select time");
    /** Label for the Now action. */
    readonly nowLabel = input<string>("Now");
    /** Label for the Done action. */
    readonly doneLabel = input<string>("Done");
    /** Label for the clear action. */
    readonly clearLabel = input<string>("Clear time");

    readonly changed = output<string | null>();
    readonly cleared = output<void>();
    readonly opened = output<void>();
    readonly closed = output<void>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly hourOptions = Array.from({ length: 24 }, (_, i) => i);
    protected readonly minuteOptions = Array.from({ length: 60 }, (_, i) => i);
    protected readonly secondOptions = Array.from({ length: 60 }, (_, i) => i);
    protected readonly inputId = computed(
        () => this.id() ?? `${this.fallbackId}-trigger`,
    );
    protected readonly labelId = `${this.fallbackId}-label`;
    protected readonly panelId = `${this.fallbackId}-panel`;
    protected readonly hintId = `${this.fallbackId}-hint`;
    protected readonly errorId = `${this.fallbackId}-error`;
    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
    );
    protected readonly isInvalid = computed(
        () => Boolean(this.error()) || this.invalid(),
    );
    protected readonly hour = computed(() => parseTime(this.value()).hour);
    protected readonly minute = computed(() => parseTime(this.value()).minute);
    protected readonly second = computed(() => parseTime(this.value()).second);
    protected readonly hasValue = computed(() => Boolean(this.value()));
    protected readonly displayText = computed(() => {
        const value = this.value();
        if (!value) {
            return this.placeholder();
        }
        const parsed = parseTime(value);
        if (this.hourCycle() === "h12") {
            const dt = timeDateTime(parsed.hour, parsed.minute, parsed.second);
            if (!dt.isValid) {
                return this.placeholder();
            }
            return DateService.format(
                dt,
                this.showSeconds() ? "h:mm:ss a" : "h:mm a",
            );
        }
        return formatTime(
            parsed.hour,
            parsed.minute,
            parsed.second,
            this.showSeconds(),
        );
    });
    protected readonly describedBy = computed(() => {
        if (this.error()) {
            return this.errorId;
        }
        if (this.hint()) {
            return this.hintId;
        }
        return null;
    });
    protected readonly showClear = computed(
        () =>
            this.clearable() &&
            this.hasValue() &&
            !this.isDisabled() &&
            !this.readonly(),
    );

    constructor() {
        effect(() => {
            const open = this.open();
            const template = this.templateRef();
            const control = this.controlRef()?.nativeElement;
            if (open && template && control && !this.overlayRef) {
                this.openOverlay(template, control);
            } else if (!open && this.overlayRef) {
                this.overlayRef.close("programmatic");
            }
        });

        inject(DestroyRef).onDestroy(() => {
            this.overlayRef?.close("programmatic");
            this.overlayRef = null;
        });
    }

    writeValue(value: string | null | undefined): void {
        if (!value) {
            this.value.set(null);
            return;
        }
        const parsed = parseTime(value);
        this.value.set(
            formatTime(
                parsed.hour,
                parsed.minute,
                parsed.second,
                this.showSeconds(),
            ),
        );
    }

    registerOnChange(fn: (value: string | null) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected pad(value: number): string {
        return pad2(value);
    }

    protected onTriggerClick(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        if (this.open()) {
            this.closeOverlay("trigger");
        } else {
            this.open.set(true);
        }
    }

    protected onTriggerKeydown(event: KeyboardEvent): void {
        if (this.isDisabled()) {
            return;
        }
        if (event.key === "ArrowDown") {
            event.preventDefault();
            if (!this.open()) {
                this.open.set(true);
            }
        }
    }

    protected onHourChange(event: Event): void {
        const select = event.target as HTMLSelectElement;
        this.updateTime(Number(select.value), this.minute(), this.second());
    }

    protected onMinuteChange(event: Event): void {
        const select = event.target as HTMLSelectElement;
        this.updateTime(this.hour(), Number(select.value), this.second());
    }

    protected onSecondChange(event: Event): void {
        const select = event.target as HTMLSelectElement;
        this.updateTime(this.hour(), this.minute(), Number(select.value));
    }

    protected selectNow(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        const now = DateService.now();
        this.updateTime(now.hour, now.minute, now.second);
    }

    protected clearInternal(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.value.set(null);
        this.onChange(null);
        this.onTouched();
        this.changed.emit(null);
        this.cleared.emit();
        this.closeOverlay("clear");
        this.triggerRef()?.nativeElement.focus();
    }

    protected onDone(): void {
        this.closeOverlay("done");
        this.triggerRef()?.nativeElement.focus();
    }

    protected clear(event: MouseEvent): void {
        event.stopPropagation();
        this.clearInternal();
    }

    protected onBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    private updateTime(hour: number, minute: number, second: number): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        const next = formatTime(
            Math.min(23, Math.max(0, hour)),
            Math.min(59, Math.max(0, minute)),
            Math.min(59, Math.max(0, second)),
            this.showSeconds(),
        );
        this.value.set(next);
        this.onChange(next);
        this.onTouched();
        this.changed.emit(next);
    }

    private openOverlay(
        template: TemplateRef<unknown>,
        control: HTMLElement,
    ): void {
        let ref: DsOverlayRef | null = null;
        ref = this.overlayService.openTemplate({
            template,
            anchor: control,
            placement: "bottom-start",
            matchAnchorWidth: true,
            modal: false,
            interactive: true,
            lockScroll: false,
            trapFocus: true,
            focusOnOpen: true,
            restoreFocus: true,
            closeOnEscape: true,
            closeOnOutsidePointer: true,
            density: this.size() ?? undefined,
            onClose: () => {
                if (this.overlayRef !== ref) {
                    return;
                }
                this.overlayRef = null;
                if (this.open()) {
                    this.open.set(false);
                }
                this.closed.emit();
            },
        });
        this.overlayRef = ref;
        this.opened.emit();
    }

    private closeOverlay(reason: string): void {
        this.overlayRef?.close(reason);
    }
}
