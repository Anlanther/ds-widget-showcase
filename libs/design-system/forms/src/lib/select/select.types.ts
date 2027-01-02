export interface DsSelectOption {
    readonly value: string;
    readonly label: string;
    readonly description?: string;
    readonly icon?: string;
    readonly disabled?: boolean;
    readonly testId?: string;
}

export type DsSelectValue = string | readonly string[] | null;

export type DsSelectKeyBoundary = "first" | "last";

export type DsSelectKeyAction =
    | { readonly type: "open" }
    | { readonly type: "close" }
    | { readonly type: "move"; readonly delta: number }
    | { readonly type: "boundary"; readonly boundary: DsSelectKeyBoundary }
    | { readonly type: "select" }
    | { readonly type: "typeahead"; readonly character: string };
