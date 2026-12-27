export type AppsView = "directory" | "my-apps";

export const DEFAULT_APPS_VIEW: AppsView = "directory";

export function isAppsView(value: unknown): value is AppsView {
    return value === "directory" || value === "my-apps";
}
