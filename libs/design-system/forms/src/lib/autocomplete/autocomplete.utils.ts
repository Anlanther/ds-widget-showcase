import type {
    DsAutocompleteBoundary,
    DsAutocompleteOption,
} from "./autocomplete.types";

export function autocompleteFilterTerm(
    value: string,
    selected: DsAutocompleteOption | null,
): string {
    if (selected && selected.value === value) {
        return "";
    }
    return value.trim().toLowerCase();
}

export function filterAutocompleteOptions(
    options: readonly DsAutocompleteOption[],
    term: string,
): readonly DsAutocompleteOption[] {
    if (!term) {
        return options;
    }
    return options.filter(
        (option) =>
            option.label.toLowerCase().includes(term) ||
            option.value.toLowerCase().includes(term),
    );
}

export function shouldShowAutocompletePanel(params: {
    readonly termLength: number;
    readonly minLength: number;
    readonly loading: boolean;
    readonly visibleCount: number;
    readonly totalCount: number;
}): boolean {
    if (params.termLength < params.minLength) {
        return false;
    }
    return (
        params.loading || params.visibleCount > 0 || params.totalCount > 0
    );
}

export function firstEnabledOptionIndex(
    options: readonly DsAutocompleteOption[],
): number {
    return options.findIndex((option) => !option.disabled);
}

export function lastEnabledOptionIndex(
    options: readonly DsAutocompleteOption[],
): number {
    for (let i = options.length - 1; i >= 0; i -= 1) {
        if (!options[i].disabled) {
            return i;
        }
    }
    return -1;
}

export function boundaryOptionIndex(
    options: readonly DsAutocompleteOption[],
    boundary: DsAutocompleteBoundary,
): number {
    return boundary === "first"
        ? firstEnabledOptionIndex(options)
        : lastEnabledOptionIndex(options);
}

export function initialActiveIndex(
    options: readonly DsAutocompleteOption[],
    autoActiveFirstOption: boolean,
): number {
    return autoActiveFirstOption ? firstEnabledOptionIndex(options) : -1;
}

export function enabledOptionIndexes(
    options: readonly DsAutocompleteOption[],
): number[] {
    return options
        .map((option, index) => (option.disabled ? -1 : index))
        .filter((index) => index >= 0);
}

export function nextActiveIndex(
    options: readonly DsAutocompleteOption[],
    current: number,
    delta: number,
): number {
    const enabled = enabledOptionIndexes(options);
    if (enabled.length === 0) {
        return current;
    }
    const position = enabled.indexOf(current);
    const start = position >= 0 ? position : delta > 0 ? -1 : 0;
    const next = (start + delta + enabled.length) % enabled.length;
    return enabled[next];
}
