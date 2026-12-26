import type { Page } from "@playwright/test";
import type {
    WidgetStateEntry,
    WidgetStateSnapshotPayload,
    WorkspaceWidgetEntry,
} from "../models/widget-state.model";

export interface ApiResult<T> {
    readonly status: number;
    readonly body: T;
}

export interface ApiInit {
    readonly method?: string;
    readonly headers?: Record<string, string>;
    readonly body?: string;
}

export async function fetchApi<T>(
    page: Page,
    url: string,
    init?: ApiInit,
): Promise<ApiResult<T>> {
    return page.evaluate(
        async ({ url: target, init: requestInit }) => {
            const response = await fetch(target, requestInit);
            return {
                status: response.status,
                body: (await response.json()) as unknown,
            };
        },
        { url, init },
    ) as Promise<ApiResult<T>>;
}

export async function fetchJson<T>(page: Page, url: string): Promise<T> {
    return page.evaluate(async (target) => {
        const response = await fetch(target);
        if (!response.ok) {
            throw new Error(`GET ${target} failed: ${response.status}`);
        }
        return (await response.json()) as unknown;
    }, url) as Promise<T>;
}

export async function readWidgetStates(
    page: Page,
): Promise<Record<string, WidgetStateEntry>> {
    return (await page.evaluate(async () => {
        const response = await fetch("/api/me/widget-state");
        return response.json();
    })) as Record<string, WidgetStateEntry>;
}

export async function readWidgetSnapshots(
    page: Page,
): Promise<Record<string, WidgetStateSnapshotPayload>> {
    const states = (await page.evaluate(async () => {
        const response = await fetch("/api/me/widget-state");
        return response.json();
    })) as Record<string, { readonly state?: WidgetStateSnapshotPayload }>;
    const snapshots: Record<string, WidgetStateSnapshotPayload> = {};
    for (const [key, entry] of Object.entries(states)) {
        if (entry?.state) {
            snapshots[key] = entry.state;
        }
    }
    return snapshots;
}

export async function readWorkspaceWidgets(
    page: Page,
    workspaceId: string,
): Promise<readonly WorkspaceWidgetEntry[]> {
    const widgets = (await page.evaluate(async () => {
        const response = await fetch("/api/me/workspace-widgets");
        return response.json();
    })) as Record<string, readonly WorkspaceWidgetEntry[]>;
    return widgets[workspaceId] ?? [];
}
