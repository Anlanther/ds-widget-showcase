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

export type DsSliderValue = number | readonly [number, number];

let nextSliderId = 0;

/** Single-value or range slider with labels and value formatting. */
@Component({
    selector: "ds-slider",
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsSlider),
            multi: true,
        },
    ],
    templateUrl: "./slider.html",
    styleUrl: "./slider.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsSlider implements ControlValueAccessor {
    private readonly fallbackId = `ds-slider-${++nextSliderId}`;
    private readonly formDisabled = signal(false);
    private onChange: (value: DsSliderValue) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    /** Slider value or range tuple; supports two-way binding and Angular forms. */
    readonly value = model<DsSliderValue>(0);
    /** Minimum value. */
    readonly min = input<number>(0);
    /** Maximum value. */
    readonly max = input<number>(100);
    /** Step increment. */
    readonly step = input<number>(1);
    /** Uses two native range inputs for a tuple value. */
    readonly range = input<boolean>(false);
    /** Visible label and accessible name source. */
    readonly label = input<string | undefined>(undefined);
    /** Helper text; linked with aria-describedby when no error is present. */
    readonly hint = input<string | undefined>(undefined);
    /** Error text; marks the control invalid and takes described-by precedence. */
    readonly error = input<string | undefined>(undefined);
    /** Fallback label on the single range input. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Accessible label for the lower range input. */
    readonly startLabel = input<string>("Minimum");
    /** Accessible label for the upper range input. */
    readonly endLabel = input<string>("Maximum");
    /** Shows formatted value text in the header. */
    readonly showValue = input<boolean>(false);
    /** Formats values; falls back to String(value). */
    readonly formatValue = input<((value: number) => string) | undefined>(
        undefined,
    );
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Combined with the form disabled state. */
    readonly disabled = input<boolean>(false);
    /** Sets aria-readonly and reverts input changes. */
    readonly readonly = input<boolean>(false);
    /** Marks the field as required and shows a visual asterisk. */
    readonly required = input<boolean>(false);
    /** Applies invalid styling and aria-invalid state. */
    readonly invalid = input<boolean>(false);

    readonly changed = output<DsSliderValue>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly inputId = `${this.fallbackId}-input`;
    protected readonly labelId = `${this.fallbackId}-label`;
    protected readonly hintId = `${this.fallbackId}-hint`;
    protected readonly errorId = `${this.fallbackId}-error`;
    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
    );
    protected readonly isInvalid = computed(
        () => Boolean(this.error()) || this.invalid(),
    );
    protected readonly describedBy = computed(() => {
        if (this.error()) {
            return this.errorId;
        }
        if (this.hint()) {
            return this.hintId;
        }
        return null;
    });

    protected readonly singleValue = computed(() => {
        const value = this.value();
        const numeric = Array.isArray(value) ? value[0] : Number(value);
        return this.clamp(numeric);
    });

    protected readonly rangeValue = computed<readonly [number, number]>(() => {
        const value = this.value();
        if (!Array.isArray(value)) {
            return [this.normalizedMin(), this.normalizedMax()];
        }
        const start = this.clamp(Number(value[0]));
        const end = this.clamp(Number(value[1]));
        return start <= end ? [start, end] : [end, start];
    });

    protected readonly startPercent = computed(() => {
        if (!this.range()) {
            return "0%";
        }
        return `${this.toPercent(this.rangeValue()[0])}%`;
    });

    protected readonly endPercent = computed(() => {
        if (!this.range()) {
            return `${this.toPercent(this.singleValue())}%`;
        }
        return `${this.toPercent(this.rangeValue()[1])}%`;
    });

    protected readonly valueText = computed(() => {
        if (this.range()) {
            const [start, end] = this.rangeValue();
            return `${this.format(start)} - ${this.format(end)}`;
        }
        return this.format(this.singleValue());
    });

    writeValue(value: unknown): void {
        if (Array.isArray(value)) {
            const start = this.clamp(Number(value[0]));
            const end = this.clamp(Number(value[1]));
            this.value.set(start <= end ? [start, end] : [end, start]);
            return;
        }
        if (typeof value === "number" && Number.isFinite(value)) {
            this.value.set(this.clamp(value));
        }
    }

    registerOnChange(fn: (value: DsSliderValue) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected onSingleInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (this.isDisabled() || this.readonly()) {
            input.value = String(this.singleValue());
            return;
        }
        const next = this.clamp(Number(input.value));
        this.value.set(next);
        this.onChange(next);
        this.onTouched();
        this.changed.emit(next);
    }

    protected onRangeInput(index: 0 | 1, event: Event): void {
        const input = event.target as HTMLInputElement;
        const current = this.rangeValue();
        if (this.isDisabled() || this.readonly()) {
            input.value = String(current[index]);
            return;
        }
        const numeric = this.clamp(Number(input.value));
        const next: [number, number] =
            index === 0
                ? [Math.min(numeric, current[1]), current[1]]
                : [current[0], Math.max(numeric, current[0])];
        this.value.set(next);
        this.onChange(next);
        this.onTouched();
        this.changed.emit(next);
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }

    private format(value: number): string {
        const formatter = this.formatValue();
        return formatter ? formatter(value) : String(value);
    }

    private normalizedMin(): number {
        return Number.isFinite(this.min()) ? this.min() : 0;
    }

    private normalizedMax(): number {
        return Number.isFinite(this.max()) ? this.max() : 100;
    }

    private clamp(value: number): number {
        const min = this.normalizedMin();
        const max = this.normalizedMax();
        const numeric = Number.isFinite(value) ? value : min;
        return Math.min(Math.max(numeric, min), Math.max(min, max));
    }

    private toPercent(value: number): number {
        const min = this.normalizedMin();
        const max = this.normalizedMax();
        if (max <= min) {
            return 0;
        }
        return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
    }
}
