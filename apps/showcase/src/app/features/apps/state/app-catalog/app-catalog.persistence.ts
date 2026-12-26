import { HttpClient } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import type { DsBadgeVariant, DsCardIconTone } from "@design-system/ui";
import type { Observable } from "rxjs";
import { map } from "rxjs";
import { isAppIconTone } from "../../constants/create-app.constants";
import {
    DEFAULT_WORKSPACE_LAYOUT_MODE,
    isWorkspaceLayoutMode,
} from "../../models/catalog-app.model";
import type {
    AppEditorValue,
    CatalogApp,
    CatalogAppOrigin,
    CatalogWorkspace,
    CatalogWorkspaceInput,
} from "../../models/catalog-app.model";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

function isCatalogAppOrigin(value: unknown): value is CatalogAppOrigin {
    return value === "builtin" || value === "managed";
}

function parseBadgeVariant(value: unknown): DsBadgeVariant | undefined {
    return isAppIconTone(value) ? value : undefined;
}

function parseWorkspace(value: unknown): CatalogWorkspace | undefined {
    if (!isRecord(value)) {
        return undefined;
    }
    const key = value["key"];
    const label = value["label"];
    const icon = value["icon"];
    const description = value["description"];
    const badge = value["badge"];
    const badgeVariant = value["badgeVariant"];
    const layoutMode = value["layoutMode"];
    const widgetTypes = value["widgetTypes"];
    const createdAt = value["createdAt"];
    const updatedAt = value["updatedAt"];
    if (
        !isNonEmptyString(key) ||
        !isNonEmptyString(label) ||
        !isNonEmptyString(icon) ||
        typeof description !== "string" ||
        (badge !== undefined && typeof badge !== "string") ||
        (badgeVariant !== undefined &&
            parseBadgeVariant(badgeVariant) === undefined) ||
        (layoutMode !== undefined && !isWorkspaceLayoutMode(layoutMode)) ||
        !isNonEmptyString(createdAt) ||
        !isNonEmptyString(updatedAt)
    ) {
        return undefined;
    }
    const parsedWidgetTypes: string[] = [];
    if (widgetTypes !== undefined) {
        if (!Array.isArray(widgetTypes)) {
            return undefined;
        }
        for (const type of widgetTypes) {
            if (!isNonEmptyString(type)) {
                return undefined;
            }
            parsedWidgetTypes.push(type);
        }
    }
    const workspace: CatalogWorkspace = {
        key: key.trim(),
        label: label.trim(),
        icon: icon.trim(),
        description: description.trim(),
        layoutMode: layoutMode ?? DEFAULT_WORKSPACE_LAYOUT_MODE,
        widgetTypes: parsedWidgetTypes,
        createdAt,
        updatedAt,
    };
    const trimmedBadge = badge?.trim();
    if (trimmedBadge) {
        return {
            ...workspace,
            badge: trimmedBadge,
            badgeVariant: parseBadgeVariant(badgeVariant) ?? "neutral",
        };
    }
    return workspace;
}

function parseApp(value: unknown): CatalogApp | undefined {
    if (!isRecord(value)) {
        return undefined;
    }
    const id = value["id"];
    const slug = value["slug"];
    const name = value["name"];
    const description = value["description"];
    const category = value["category"];
    const tags = value["tags"];
    const icon = value["icon"];
    const iconTone = value["iconTone"];
    const origin = value["origin"];
    const workspaces = value["workspaces"];
    const createdAt = value["createdAt"];
    const updatedAt = value["updatedAt"];
    if (
        !isNonEmptyString(id) ||
        !isNonEmptyString(slug) ||
        !isNonEmptyString(name) ||
        typeof description !== "string" ||
        !isNonEmptyString(category) ||
        !Array.isArray(tags) ||
        !tags.every(isNonEmptyString) ||
        !isNonEmptyString(icon) ||
        !isAppIconTone(iconTone) ||
        !isCatalogAppOrigin(origin) ||
        !Array.isArray(workspaces) ||
        !isNonEmptyString(createdAt) ||
        !isNonEmptyString(updatedAt)
    ) {
        return undefined;
    }
    const parsedWorkspaces: CatalogWorkspace[] = [];
    for (const rawWorkspace of workspaces) {
        const workspace = parseWorkspace(rawWorkspace);
        if (!workspace) {
            return undefined;
        }
        parsedWorkspaces.push(workspace);
    }
    return {
        id: id.trim(),
        slug: slug.trim(),
        name: name.trim(),
        description: description.trim(),
        category: category.trim(),
        tags: tags.map((tag) => tag.trim()),
        icon: icon.trim(),
        iconTone: iconTone as DsCardIconTone,
        origin,
        workspaces: parsedWorkspaces,
        createdAt,
        updatedAt,
    };
}

export function parseCatalogApps(value: unknown): readonly CatalogApp[] {
    if (!Array.isArray(value)) {
        throw new Error("The app catalog response was invalid.");
    }
    return value.flatMap((item) => {
        const app = parseApp(item);
        return app ? [app] : [];
    });
}

function parseCatalogAppResponse(value: unknown): CatalogApp {
    const app = parseApp(value);
    if (!app) {
        throw new Error("The app response was invalid.");
    }
    return app;
}

function parseCatalogWorkspaceResponse(value: unknown): CatalogWorkspace {
    const workspace = parseWorkspace(value);
    if (!workspace) {
        throw new Error("The workspace response was invalid.");
    }
    return workspace;
}

@Service()
export class AppCatalogPersistence {
    private readonly http = inject(HttpClient);

    load(): Observable<readonly CatalogApp[]> {
        return this.http
            .get<unknown>("/api/apps")
            .pipe(map((payload) => parseCatalogApps(payload)));
    }

    createApp(value: AppEditorValue): Observable<CatalogApp> {
        return this.http
            .post<unknown>("/api/apps", value)
            .pipe(map((payload) => parseCatalogAppResponse(payload)));
    }

    updateApp(appId: string, value: AppEditorValue): Observable<CatalogApp> {
        return this.http
            .put<unknown>(`/api/apps/${encodeURIComponent(appId)}`, value)
            .pipe(map((payload) => parseCatalogAppResponse(payload)));
    }

    deleteApp(appId: string): Observable<void> {
        return this.http
            .delete<unknown>(`/api/apps/${encodeURIComponent(appId)}`)
            .pipe(map(() => undefined));
    }

    createWorkspace(
        appId: string,
        value: CatalogWorkspaceInput,
    ): Observable<CatalogWorkspace> {
        return this.http
            .post<unknown>(
                `/api/apps/${encodeURIComponent(appId)}/workspaces`,
                value,
            )
            .pipe(map((payload) => parseCatalogWorkspaceResponse(payload)));
    }

    updateWorkspace(
        appId: string,
        workspaceKey: string,
        value: CatalogWorkspaceInput,
    ): Observable<CatalogWorkspace> {
        return this.http
            .put<unknown>(
                `/api/apps/${encodeURIComponent(appId)}/workspaces/${encodeURIComponent(workspaceKey)}`,
                value,
            )
            .pipe(map((payload) => parseCatalogWorkspaceResponse(payload)));
    }

    deleteWorkspace(appId: string, workspaceKey: string): Observable<void> {
        return this.http
            .delete<unknown>(
                `/api/apps/${encodeURIComponent(appId)}/workspaces/${encodeURIComponent(workspaceKey)}`,
            )
            .pipe(map(() => undefined));
    }
}
