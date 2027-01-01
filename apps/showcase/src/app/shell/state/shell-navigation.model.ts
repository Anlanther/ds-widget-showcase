export type ShellNavigationResult =
    | { readonly ok: true }
    | { readonly ok: false; readonly reason: string };

export interface OpenAppOptions {
    readonly navigate?: boolean;
    readonly workspaceId?: string;
}
