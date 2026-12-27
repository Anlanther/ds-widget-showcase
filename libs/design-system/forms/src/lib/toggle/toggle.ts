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
import { DsSwitchIndicator } from "@design-system/ui";

let nextToggleId = 0;

@Component({
    selector: "ds-toggle",
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsToggle),
            multi: true,
        },
    ],
    imports: [DsSwitchIndicator],
    templateUrl: "./toggle.html",
    styleUrl: "./toggle.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsToggle implements ControlValueAccessor {
    private readonly fallbackId = `ds-toggle-${++nextToggleId}`;
    private readonly formDisabled = signal(false);
    private onChange: (value: boolean) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    readonly label = input<string | undefined>(undefined);
    readonly description = input<string | undefined>(undefined);
    readonly size = input<DsSize | undefined>(undefined);
    readonly disabled = input<boolean>(false);
    readonly name = input<string | undefined>(undefined);
    readonly id = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly checked = model<boolean>(false);

    readonly changed = output<boolean>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly switchId = computed(() => this.id() ?? this.fallbackId);
    protected readonly labelId = computed(() => `${this.switchId()}-label`);
    protected readonly descriptionId = computed(
        () => `${this.switchId()}-description`,
    );
    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
    );

    writeValue(value: boolean | null | undefined): void {
        this.checked.set(Boolean(value));
    }

    registerOnChange(fn: (value: boolean) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected toggle(): void {
        if (this.isDisabled()) {
            return;
        }
        const next = !this.checked();
        this.checked.set(next);
        this.onChange(next);
        this.onTouched();
        this.changed.emit(next);
    }
}
