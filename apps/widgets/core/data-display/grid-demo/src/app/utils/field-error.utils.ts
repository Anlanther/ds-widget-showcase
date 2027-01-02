import type { FieldState } from "@angular/forms/signals";

export function fieldError<TValue>(
    field: FieldState<TValue>,
    show: boolean,
): string | undefined {
    if (!show) {
        return undefined;
    }
    const errors = field.errors();
    if (errors.length === 0) {
        return undefined;
    }
    return errors[0]?.message ?? "Invalid value.";
}
