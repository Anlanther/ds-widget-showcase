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
import { DsChip } from "./chip";

export interface DsChipOption {
    readonly value: string;
    readonly label: string;
    readonly icon?: string;
    readonly disabled?: boolean;
}

export type DsChipSelectionMode = "single" | "multiple";
export type DsChipListValue = string | readonly string[] | null;

let nextChipListId = 0;

/** Group of chips bound to a single or multiple selection value. */
@Component({
    selector: "ds-chip-list",
    imports: [DsChip],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsChipList),
            multi: true,
        },
    ],
    templateUrl: "./chip-list.html",
    styleUrl: "./chip-list.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsChipList implements ControlValueAccessor {
    private readonly fallbackId = `ds-chip-list-${++nextChipListId}`;
    private readonly formDisabled = signal(false);
    private onChange: (value: DsChipListValue) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    /** Chip option definitions. */
    readonly options = input<readonly DsChipOption[]>([]);
    /** Selected value or values; supports two-way binding and Angular forms. */
    readonly value = model<DsChipListValue>(null);
    /** Single or multiple selection mode. */
    readonly selectionMode = input<DsChipSelectionMode>("multiple");
    /** Forwards remove buttons to each chip. */
    readonly removable = input<boolean>(false);
    /** Accessible label prefix forwarded to each chip remove button. */
    readonly removeLabel = input<string>("Remove");
    /** Visible label and group label; shows an asterisk when required. */
    readonly label = input<string | undefined>(undefined);
    /** Helper text; linked with aria-describedby when no error is present. */
    readonly hint = input<string | undefined>(undefined);
    /** Error text; marks the control invalid and takes aria-describedby precedence. */
    readonly error = input<string | undefined>(undefined);
    /** Fallback label on the group when no visible label is provided. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Inherits surrounding density when omitted and is forwarded to chips. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Combined with the form disabled state and option-level disabled state. */
    readonly disabled = input<boolean>(false);
    /** Blocks selection changes and removal. */
    readonly readonly = input<boolean>(false);
    /** Marks the field as required and shows a visual asterisk. */
    readonly required = input<boolean>(false);
    /** Applies invalid state together with error. */
    readonly invalid = input<boolean>(false);

    readonly changed = output<DsChipListValue>();
    readonly removed = output<DsChipOption>();

    protected readonly labelId = `${this.fallbackId}-label`;
    protected readonly hintId = `${this.fallbackId}-hint`;
    protected readonly errorId = `${this.fallbackId}-error`;
    protected readonly isMultiple = computed(
        () => this.selectionMode() === "multiple",
    );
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

    writeValue(value: unknown): void {
        if (Array.isArray(value)) {
            this.value.set([...value] as string[]);
        } else if (typeof value === "string") {
            this.value.set(value);
        } else {
            this.value.set(null);
        }
    }

    registerOnChange(fn: (value: DsChipListValue) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected isOptionDisabled(option: DsChipOption): boolean {
        return this.isDisabled() || Boolean(option.disabled);
    }

    protected isSelected(value: string): boolean {
        const current = this.value();
        if (Array.isArray(current)) {
            return current.includes(value);
        }
        return current === value;
    }

    protected onChipSelected(selected: boolean, option: DsChipOption): void {
        if (this.isOptionDisabled(option) || this.readonly()) {
            return;
        }
        let next: DsChipListValue;
        if (this.isMultiple()) {
            const current = Array.isArray(this.value())
                ? [...(this.value() as readonly string[])]
                : [];
            const index = current.indexOf(option.value);
            if (selected && index < 0) {
                current.push(option.value);
            } else if (!selected && index >= 0) {
                current.splice(index, 1);
            }
            next = current;
        } else {
            next = selected ? option.value : null;
        }
        this.commit(next);
    }

    protected onChipRemoved(option: DsChipOption): void {
        if (this.isOptionDisabled(option) || this.readonly()) {
            return;
        }
        this.removed.emit(option);
        if (!this.isSelected(option.value)) {
            return;
        }
        const current = this.value();
        if (Array.isArray(current)) {
            this.commit(current.filter((value) => value !== option.value));
        } else {
            this.commit(null);
        }
    }

    private commit(next: DsChipListValue): void {
        this.value.set(next);
        this.onChange(next);
        this.onTouched();
        this.changed.emit(next);
    }
}
