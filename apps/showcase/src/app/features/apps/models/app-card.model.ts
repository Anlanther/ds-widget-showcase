import type { DsCardIconTone } from "@design-system/ui";
import { toKebabCase } from "../../../core/utils/kebab-case";
import type { UserApp } from "./user-app.model";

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
    readonly widgetTypes?: readonly string[];
    readonly locked?: boolean;
    readonly lockReason?: string;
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
