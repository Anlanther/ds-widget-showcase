import { Injectable } from "@angular/core";
import type { AppsView } from "../../features/apps/models/apps-view.model";
import { DEFAULT_APPS_VIEW } from "../../features/apps/models/apps-view.model";
import {
    APPS_TAB_ID,
    shellFixedTabById,
    shellFixedTabBySegment,
} from "../constants/shell-tabs.constants";
import type { ShellTab } from "../models/shell-tab.model";

const APPS_SEGMENT = "apps";
const DIRECTORY_SEGMENT = "directory";
const MY_APPS_SEGMENT = "my-apps";
const WORKSPACES_SEGMENT = "workspaces";

export type ShellRoute =
    | { readonly kind: "default" }
    | { readonly kind: "app"; readonly slug: string }
    | {
          readonly kind: "fixed";
          readonly tabId: string;
          readonly view?: AppsView;
          readonly canonicalize?: boolean;
      }
    | {
          readonly kind: "workspace";
          readonly tabId: string;
      }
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

@Injectable()
export class ShellRouteService {
    parse(url: string): ShellRoute {
        const segments = parseSegments(url);
        if (segments.length === 0) {
            return { kind: "default" };
        }
        if (segments.length === 1) {
            const segment = segments[0] ?? "";
            const fixedTab = shellFixedTabBySegment(segment);
            if (fixedTab) {
                return {
                    kind: "fixed",
                    tabId: fixedTab.id,
                    view: fixedTab.kind === "apps" ? "directory" : undefined,
                };
            }
            if (segment === MY_APPS_SEGMENT) {
                return {
                    kind: "fixed",
                    tabId: APPS_TAB_ID,
                    view: "my-apps",
                    canonicalize: true,
                };
            }
            return { kind: "app", slug: segment };
        }
        if (segments.length === 2) {
            const [first, second] = segments;
            if (first === APPS_SEGMENT) {
                if (second === MY_APPS_SEGMENT) {
                    return {
                        kind: "fixed",
                        tabId: APPS_TAB_ID,
                        view: "my-apps",
                    };
                }
                if (second === DIRECTORY_SEGMENT) {
                    return {
                        kind: "fixed",
                        tabId: APPS_TAB_ID,
                        view: "directory",
                        canonicalize: true,
                    };
                }
                return { kind: "unknown" };
            }
            if (first === WORKSPACES_SEGMENT) {
                return { kind: "workspace", tabId: second ?? "" };
            }
        }
        return { kind: "unknown" };
    }

    pathForAppsView(view: AppsView): string {
        if (view === "my-apps") {
            return `/${APPS_SEGMENT}/${MY_APPS_SEGMENT}`;
        }
        return `/${APPS_SEGMENT}`;
    }

    pathForTab(
        tab: ShellTab | undefined,
        tabId: string,
        view: AppsView = DEFAULT_APPS_VIEW,
    ): string {
        const fixedTab = shellFixedTabById(tabId);
        if (fixedTab) {
            if (tabId === APPS_TAB_ID) {
                return this.pathForAppsView(view);
            }
            return `/${fixedTab.segment}`;
        }
        if (tab?.slug) {
            return `/${encodeURIComponent(tab.slug)}`;
        }
        return `/${WORKSPACES_SEGMENT}/${encodeURIComponent(tabId)}`;
    }

    isRouteForActivePage(
        route: ShellRoute,
        activeTabId: string,
        activeTab: ShellTab | undefined,
        view: AppsView = DEFAULT_APPS_VIEW,
    ): boolean {
        switch (route.kind) {
            case "default":
                return activeTabId === APPS_TAB_ID && view === "directory";
            case "fixed":
                return (
                    activeTabId === route.tabId &&
                    (route.tabId !== APPS_TAB_ID ||
                        view === (route.view ?? "directory"))
                );
            case "workspace":
                return activeTabId === route.tabId;
            case "app":
                return (
                    activeTab?.id === activeTabId &&
                    activeTab.slug === route.slug
                );
            default:
                return false;
        }
    }
}
