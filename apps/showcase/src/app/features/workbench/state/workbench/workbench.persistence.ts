import { HttpClient } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import type { DsBadgeVariant, DsCardIconTone } from "@design-system/ui";
import type { WidgetFrameConfig } from "@shared-state/shared-state";
import { map } from "rxjs";
import type { Observable } from "rxjs";
import type {
    WidgetInstanceMetadata,
    WidgetLayout,
    WorkspaceWidget,
} from "../../models/workbench.model";

const BADGE_VARIANTS: readonly DsBadgeVariant[] = [
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "outline",
];

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

function isBadgeVariant(value: unknown): value is DsBadgeVariant {
    return (
        typeof value === "string" &&
        BADGE_VARIANTS.includes(value as DsBadgeVariant)
    );
}

function isIconTone(value: unknown): value is DsCardIconTone {
    return isBadgeVariant(value);
}

const WIDGET_FRAME_KEYS: readonly string[] = [
    "hideHeader",
    "transparentBackground",
];

function parseFrameConfig(value: unknown): {
    readonly valid: boolean;
    readonly frame?: WidgetFrameConfig;
} {
    if (value === undefined) {
        return { valid: true };
    }
    if (!isRecord(value)) {
        return { valid: false };
    }
    const frame: { hideHeader?: boolean; transparentBackground?: boolean } = {};
    for (const [key, flag] of Object.entries(value)) {
        if (!WIDGET_FRAME_KEYS.includes(key) || typeof flag !== "boolean") {
            return { valid: false };
        }
        if (key === "hideHeader") {
            frame.hideHeader = flag;
        } else {
            frame.transparentBackground = flag;
        }
    }
    return Object.keys(frame).length > 0
        ? { valid: true, frame }
        : { valid: true };
}

function parseLayout(value: unknown): WidgetLayout | undefined {
    if (!isRecord(value)) {
        return undefined;
    }
    const x = value["x"];
    const y = value["y"];
    const cols = value["cols"];
    const rows = value["rows"];
    if (
        typeof x !== "number" ||
        !Number.isFinite(x) ||
        typeof y !== "number" ||
        !Number.isFinite(y) ||
        typeof cols !== "number" ||
        !Number.isFinite(cols) ||
        typeof rows !== "number" ||
        !Number.isFinite(rows)
    ) {
        return undefined;
    }
    return { x, y, cols, rows };
}

function parseMetadata(value: unknown): WidgetInstanceMetadata | undefined {
    if (!isRecord(value)) {
        return undefined;
    }
    const uuid = value["uuid"];
    const name = value["name"];
    const description = value["description"];
    const tags = value["tags"];
    if (
        !isNonEmptyString(uuid) ||
        !isNonEmptyString(name) ||
        typeof description !== "string" ||
        !Array.isArray(tags)
    ) {
        return undefined;
    }
    const parsedTags: string[] = [];
    for (const tag of tags) {
        if (!isNonEmptyString(tag)) {
            return undefined;
        }
        parsedTags.push(tag);
    }
    return { uuid, name, description, tags: parsedTags };
}

function parseWorkspaceWidget(value: unknown): WorkspaceWidget | undefined {
    if (!isRecord(value)) {
        return undefined;
    }
    const type = value["type"];
    const metadata = parseMetadata(value["metadata"]);
    const icon = value["icon"];
    const iconTone = value["iconTone"];
    const badge = value["badge"];
    const badgeVariant = value["badgeVariant"];
    const parsedFrame = parseFrameConfig(value["frame"]);
    const layout = parseLayout(value["layout"]);
    if (
        !isNonEmptyString(type) ||
        !metadata ||
        !isNonEmptyString(icon) ||
        !isIconTone(iconTone) ||
        !parsedFrame.valid ||
        !layout ||
        (badge !== undefined && typeof badge !== "string") ||
        (badgeVariant !== undefined && !isBadgeVariant(badgeVariant))
    ) {
        return undefined;
    }
    return {
        type,
        metadata,
        icon,
        iconTone,
        badge: badge || undefined,
        badgeVariant: badgeVariant as DsBadgeVariant | undefined,
        ...(parsedFrame.frame ? { frame: parsedFrame.frame } : {}),
        layout,
    };
}

export function parseWorkspaceWidgets(
    value: unknown,
): ReadonlyMap<string, readonly WorkspaceWidget[]> {
    const result = new Map<string, readonly WorkspaceWidget[]>();
    if (!isRecord(value)) {
        return result;
    }
    for (const [workspaceId, rawWidgets] of Object.entries(value)) {
        if (!isNonEmptyString(workspaceId) || !Array.isArray(rawWidgets)) {
            continue;
        }
        const widgets: WorkspaceWidget[] = [];
        for (const rawWidget of rawWidgets) {
            const widget = parseWorkspaceWidget(rawWidget);
            if (widget) {
                widgets.push(widget);
            }
        }
        result.set(workspaceId, widgets);
    }
    return result;
}

export function serializeWorkspaceWidgets(
    widgetsByWorkspace: ReadonlyMap<string, readonly WorkspaceWidget[]>,
): Record<string, readonly WorkspaceWidget[]> {
    const serialized: Record<string, readonly WorkspaceWidget[]> = {};
    for (const [workspaceId, widgets] of widgetsByWorkspace) {
        serialized[workspaceId] = widgets;
    }
    return serialized;
}

@Service()
export class WorkbenchPersistence {
    private readonly http = inject(HttpClient);

    load(): Observable<ReadonlyMap<string, readonly WorkspaceWidget[]>> {
        return this.http
            .get<unknown>("/api/me/workspace-widgets")
            .pipe(map((payload) => parseWorkspaceWidgets(payload)));
    }

    save(
        widgetsByWorkspace: ReadonlyMap<string, readonly WorkspaceWidget[]>,
    ): Observable<void> {
        return this.http
            .put<unknown>(
                "/api/me/workspace-widgets",
                serializeWorkspaceWidgets(widgetsByWorkspace),
            )
            .pipe(map(() => undefined));
    }
}
