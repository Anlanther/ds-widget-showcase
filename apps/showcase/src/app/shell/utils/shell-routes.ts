import {
    APPS_TAB_ID,
    COMPOSITIONS_TAB_ID,
    MY_APPS_TAB_ID,
    WIDGET_LIFECYCLE_TAB_ID,
} from "../constants/shell-tabs.constants";
import type { ShellTab } from "../models/shell-tab.model";

const APPS_ROUTE = "apps";
const MY_APPS_ROUTE = "my-apps";
const COMPOSITIONS_ROUTE = "compositions";
const WIDGET_LIFECYCLE_ROUTE = "widget-lifecycle";
const WORKSPACES_ROUTE = "workspaces";

export type ShellRoute =
    | { readonly kind: "default" }
    | { readonly kind: "apps" }
    | { readonly kind: "my-apps" }
    | { readonly kind: "compositions" }
    | { readonly kind: "widget-lifecycle" }
    | { readonly kind: "workspace"; readonly tabId: string }
    | { readonly kind: "app"; readonly slug: string }
    | { readonly kind: "unknown" };

function parseSegments(url: string): readonly string[] {
    const path = url.split(/[?#]/)[0] ?? "";
    return path
        .split("/")
        .filter((segment) => segment.length > 0)
        .map((segment) => {
            try {
                return decodeURIComponent(segment);
            } catch {
                return segment;
            }
        });
}

export function parseShellRoute(url: string): ShellRoute {
    const segments = parseSegments(url);
    if (segments.length === 0) {
        return { kind: "default" };
    }
    if (segments.length === 1) {
        if (segments[0] === APPS_ROUTE) {
            return { kind: "apps" };
        }
        if (segments[0] === MY_APPS_ROUTE) {
            return { kind: "my-apps" };
        }
        if (segments[0] === COMPOSITIONS_ROUTE) {
            return { kind: "compositions" };
        }
        if (segments[0] === WIDGET_LIFECYCLE_ROUTE) {
            return { kind: "widget-lifecycle" };
        }
        return { kind: "app", slug: segments[0] ?? "" };
    }
    if (segments.length === 2 && segments[0] === WORKSPACES_ROUTE) {
        return { kind: "workspace", tabId: segments[1] ?? "" };
    }
    return { kind: "unknown" };
}

export function routePathForTab(
    tab: ShellTab | undefined,
    tabId: string,
    defaultTabId: string,
): string {
    if (tabId === APPS_TAB_ID) {
        return `/${APPS_ROUTE}`;
    }
    if (tabId === MY_APPS_TAB_ID) {
        return `/${MY_APPS_ROUTE}`;
    }
    if (tabId === COMPOSITIONS_TAB_ID) {
        return `/${COMPOSITIONS_ROUTE}`;
    }
    if (tabId === WIDGET_LIFECYCLE_TAB_ID) {
        return `/${WIDGET_LIFECYCLE_ROUTE}`;
    }
    if (tab?.slug) {
        return `/${encodeURIComponent(tab.slug)}`;
    }
    if (tabId === defaultTabId) {
        return "/";
    }
    return `/${WORKSPACES_ROUTE}/${encodeURIComponent(tabId)}`;
}
