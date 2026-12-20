import type { DsCardIconTone } from "@design-system/ui";
import { toKebabCase } from "../../../core/utils/kebab-case";
import type { AppCardItem, AppWorkspaceDefinition } from "./app-card.model";

export interface BuiltInApp {
    readonly id: string;
    readonly name: string;
    readonly description: string;
    readonly category: string;
    readonly tags: readonly string[];
    readonly icon: string;
    readonly iconTone: DsCardIconTone;
    readonly workspaces: readonly AppWorkspaceDefinition[];
}

export function builtInAppToCard(
    app: BuiltInApp,
    reason?: string,
): AppCardItem {
    return {
        id: app.id,
        name: app.name,
        slug: toKebabCase(app.name),
        description: app.description,
        category: app.category,
        tags: app.tags,
        icon: app.icon,
        iconTone: app.iconTone,
        meta: "Built-in app",
        metaIcon: "layers",
        reason,
        created: false,
        workspaces: app.workspaces,
    };
}
