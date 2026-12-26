import { remoteManifestUrl } from "./remote-manifest";

export interface WidgetGrouping {
    readonly domainId: string;
    readonly widgetGroupId: string;
    readonly widgetGroupName: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

export async function loadManifestWidgetGrouping(): Promise<
    ReadonlyMap<string, WidgetGrouping>
> {
    const grouping = new Map<string, WidgetGrouping>();
    try {
        const response = await fetch(
            new URL("widget-inventory.json", remoteManifestUrl()),
            { cache: "no-store" },
        );
        if (!response.ok) {
            return grouping;
        }
        const payload: unknown = await response.json();
        if (!isRecord(payload) || !Array.isArray(payload["widgets"])) {
            return grouping;
        }
        for (const raw of payload["widgets"]) {
            if (!isRecord(raw)) {
                continue;
            }
            const widgetType = raw["widgetType"];
            const domainId = raw["domainId"];
            const widgetGroupId = raw["widgetGroupId"];
            const widgetGroupName = raw["widgetGroupName"];
            if (
                !isNonEmptyString(widgetType) ||
                !isNonEmptyString(domainId) ||
                !isNonEmptyString(widgetGroupId)
            ) {
                continue;
            }
            grouping.set(widgetType, {
                domainId,
                widgetGroupId,
                widgetGroupName: isNonEmptyString(widgetGroupName)
                    ? widgetGroupName
                    : widgetGroupId,
            });
        }
    } catch {
        // Static manifest previews may not expose a widget inventory endpoint.
    }
    return grouping;
}
