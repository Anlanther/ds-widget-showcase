import type { DsCardIconTone } from "@design-system/ui";
import type { WidgetMetadata } from "@shared-state/shared-state";
import { toKebabCase } from "../../../core/utils/kebab-case";
import type { UserApp } from "./user-app.model";

const CATALOG_APP_ID_PREFIX = "catalog:";

export interface AppCardItem {
    readonly id: string;
    readonly name: string;
    readonly slug: string;
    readonly description: string;
    readonly category: string;
    readonly tags: readonly string[];
    readonly icon: string;
    readonly iconTone: DsCardIconTone;
    readonly meta: string;
    readonly metaIcon: string;
    readonly reason?: string;
    readonly created: boolean;
    readonly widgetType?: string;
    readonly locked?: boolean;
    readonly lockReason?: string;
}

export function catalogAppId(type: string): string {
    return `${CATALOG_APP_ID_PREFIX}${type}`;
}

export function catalogAppToCard(
    app: WidgetMetadata,
    reason?: string,
): AppCardItem {
    return {
        id: catalogAppId(app.type),
        name: app.name,
        slug: toKebabCase(app.name),
        description: app.description,
        category: app.category,
        tags: app.tags,
        icon: app.icon,
        iconTone: app.iconTone,
        meta: app.type,
        metaIcon: "code",
        reason,
        created: false,
        widgetType: app.type,
    };
}

export function createdAppToCard(app: UserApp): AppCardItem {
    return {
        id: app.id,
        name: app.name,
        slug: toKebabCase(app.name),
        description: app.description || "Personal app created by you.",
        category: app.category,
        tags: app.tags,
        icon: app.icon,
        iconTone: app.iconTone,
        meta: "Created app",
        metaIcon: "sparkles",
        created: true,
    };
}
