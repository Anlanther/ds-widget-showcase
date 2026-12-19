export const WORKSPACE_SIDEBAR_MIN_WIDTH = 200;
export const WORKSPACE_SIDEBAR_MAX_WIDTH = 420;
export const WORKSPACE_SIDEBAR_DEFAULT_WIDTH = 264;
export const WORKSPACE_SIDEBAR_KEYBOARD_STEP = 16;

export function clampWorkspaceSidebarWidth(width: number): number {
    if (!Number.isFinite(width)) {
        return WORKSPACE_SIDEBAR_DEFAULT_WIDTH;
    }
    return Math.min(
        WORKSPACE_SIDEBAR_MAX_WIDTH,
        Math.max(WORKSPACE_SIDEBAR_MIN_WIDTH, Math.round(width)),
    );
}
