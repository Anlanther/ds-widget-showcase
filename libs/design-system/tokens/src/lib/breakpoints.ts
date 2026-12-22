export interface DsBreakpoints {
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
}

/**
 * Breakpoint widths shared with `libs/design-system/styles/scss/_breakpoints.scss`.
 * Keep both definitions in sync.
 */
export const DS_BREAKPOINTS: DsBreakpoints = {
    sm: 520,
    md: 720,
    lg: 900,
};

export type DsBreakpoint = keyof DsBreakpoints;

export function dsBreakpointDownQuery(breakpoint: DsBreakpoint): string {
    return `(max-width: ${DS_BREAKPOINTS[breakpoint]}px)`;
}

export function dsBreakpointUpQuery(breakpoint: DsBreakpoint): string {
    return `(min-width: ${DS_BREAKPOINTS[breakpoint]}px)`;
}
