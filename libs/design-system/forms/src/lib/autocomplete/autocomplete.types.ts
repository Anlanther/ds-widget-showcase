export interface DsAutocompleteOption {
    readonly value: string;
    readonly label: string;
    readonly description?: string;
    readonly icon?: string;
    readonly disabled?: boolean;
}

export type DsAutocompleteBoundary = "first" | "last";
