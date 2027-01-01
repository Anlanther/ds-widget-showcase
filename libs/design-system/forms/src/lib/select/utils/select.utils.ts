import type {
    DsSelectKeyAction,
    DsSelectKeyBoundary,
    DsSelectOption,
    DsSelectValue,
} from "../select.types";

export function normalizeSelectValue(value: unknown): DsSelectValue {
    if (Array.isArray(value)) {
        return [...value] as string[];
    }
    if (typeof value === "string") {
        return value;
    }
    return null;
}

export function selectedSelectValues(value: DsSelectValue): readonly string[] {
    if (Array.isArray(value)) {
        return value;
    }
    if (typeof value === "string" && value.length > 0) {
        return [value];
    }
    return [];
}

export function selectedSelectOptions(
    options: readonly DsSelectOption[],
    values: readonly string[],
): readonly DsSelectOption[] {
    return options.filter((option) => values.includes(option.value));
}

export function selectDisplayText(
    selected: readonly DsSelectOption[],
    placeholder: string,
): string {
    if (selected.length === 0) {
        return placeholder;
    }
    return selected.map((option) => option.label).join(", ");
}

export function selectSelectedIcon(
    selected: readonly DsSelectOption[],
): string | undefined {
    return selected.length === 1 ? selected[0].icon : undefined;
}

export function selectOptionId(prefix: string, index: number): string {
    return `${prefix}-option-${index}`;
}

export function firstEnabledIndex(options: readonly DsSelectOption[]): number {
    return options.findIndex((option) => !option.disabled);
}

export function lastEnabledIndex(options: readonly DsSelectOption[]): number {
    for (let i = options.length - 1; i >= 0; i -= 1) {
        if (!options[i].disabled) {
            return i;
        }
    }
    return -1;
}

export function initialActiveIndex(
    options: readonly DsSelectOption[],
    selectedValues: readonly string[],
): number {
    const selectedIndex = options.findIndex(
        (option) => !option.disabled && selectedValues.includes(option.value),
    );
    return selectedIndex >= 0 ? selectedIndex : firstEnabledIndex(options);
}

export function boundaryActiveIndex(
    options: readonly DsSelectOption[],
    boundary: DsSelectKeyBoundary,
): number {
    return boundary === "first"
        ? firstEnabledIndex(options)
        : lastEnabledIndex(options);
}

export function resolveSelectKeyAction(
    event: KeyboardEvent,
    open: boolean,
): DsSelectKeyAction | null {
    switch (event.key) {
        case "ArrowDown":
            return open ? { type: "move", delta: 1 } : { type: "open" };
        case "ArrowUp":
            return open ? { type: "move", delta: -1 } : { type: "open" };
        case "Home":
            return open ? { type: "boundary", boundary: "first" } : null;
        case "End":
            return open ? { type: "boundary", boundary: "last" } : null;
        case "Enter":
        case " ":
            return open ? { type: "select" } : { type: "open" };
        case "Tab":
            return open ? { type: "close" } : null;
        default:
            if (
                event.key.length === 1 &&
                !event.ctrlKey &&
                !event.metaKey &&
                !event.altKey
            ) {
                return { type: "typeahead", character: event.key };
            }
            return null;
    }
}

export interface DsSelectKeyHandlers {
    readonly open: () => void;
    readonly close: () => void;
    readonly move: (delta: number) => void;
    readonly boundary: (boundary: DsSelectKeyBoundary) => void;
    readonly select: () => void;
    readonly typeahead: (character: string) => void;
}

export function runSelectKeyAction(
    action: DsSelectKeyAction,
    handlers: DsSelectKeyHandlers,
): void {
    switch (action.type) {
        case "open":
            handlers.open();
            return;
        case "close":
            handlers.close();
            return;
        case "move":
            handlers.move(action.delta);
            return;
        case "boundary":
            handlers.boundary(action.boundary);
            return;
        case "select":
            handlers.select();
            return;
        case "typeahead":
            handlers.typeahead(action.character);
            return;
    }
}

export function moveActiveIndex(
    options: readonly DsSelectOption[],
    currentIndex: number,
    delta: number,
): number {
    const enabled = options
        .map((option, index) => (option.disabled ? -1 : index))
        .filter((index) => index >= 0);
    if (enabled.length === 0) {
        return currentIndex;
    }
    const current = enabled.indexOf(currentIndex);
    const start = current >= 0 ? current : delta > 0 ? -1 : 0;
    const next = (start + delta + enabled.length) % enabled.length;
    return enabled[next];
}

export function typeaheadMatchIndex(
    options: readonly DsSelectOption[],
    buffer: string,
    activeIndex: number,
): number {
    const start = activeIndex >= 0 ? activeIndex + 1 : 0;
    const ordered = [...options.slice(start), ...options.slice(0, start)];
    const match = ordered.find(
        (option) =>
            !option.disabled && option.label.toLowerCase().startsWith(buffer),
    );
    return match ? options.indexOf(match) : -1;
}

export function nextSelectionValue(
    current: DsSelectValue,
    option: DsSelectOption,
    multiple: boolean,
): DsSelectValue {
    if (!multiple) {
        return option.value;
    }
    const values = [...selectedSelectValues(current)];
    const index = values.indexOf(option.value);
    if (index >= 0) {
        values.splice(index, 1);
    } else {
        values.push(option.value);
    }
    return values;
}

export function clearedSelectionValue(multiple: boolean): DsSelectValue {
    return multiple ? [] : null;
}
