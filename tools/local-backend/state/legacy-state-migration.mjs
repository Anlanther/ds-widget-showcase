import { DateService } from "../../date-service.mjs";
import { isNonEmptyString } from "../../shared/validation/validation.mjs";
import {
    appWorkspaceId,
    canonicalizeStoredAppCategory,
    createDefaultWorkspace,
    isIconTone,
    normalizeWorkspaceInput,
    toKebabCase,
    uniqueSlug,
} from "../catalog.mjs";

export function migrateLegacyCatalogData(state, legacyUsers) {
    if (legacyUsers.length === 0) {
        return;
    }
    const now = DateService.nowISO();
    const existingIds = new Set(state.catalog.apps.map((app) => app.id));
    const existingSlugs = new Set(state.catalog.apps.map((app) => app.slug));
    for (const legacyUser of legacyUsers) {
        for (const rawApp of legacyUser.createdApps) {
            const id = rawApp["id"];
            const name = rawApp["name"];
            if (
                !isNonEmptyString(id) ||
                existingIds.has(id) ||
                !isNonEmptyString(name)
            ) {
                continue;
            }
            const icon = isNonEmptyString(rawApp["icon"])
                ? rawApp["icon"].trim()
                : "grid";
            const iconTone = isIconTone(rawApp["iconTone"])
                ? rawApp["iconTone"]
                : "primary";
            const description =
                typeof rawApp["description"] === "string"
                    ? rawApp["description"].trim()
                    : "";
            const category = canonicalizeStoredAppCategory(rawApp["category"]);
            const tags = Array.isArray(rawApp["tags"])
                ? rawApp["tags"].filter(isNonEmptyString)
                : [];
            const createdAt = isNonEmptyString(rawApp["createdAt"])
                ? rawApp["createdAt"]
                : now;
            const slug = uniqueSlug(toKebabCase(name), existingSlugs);
            existingSlugs.add(slug);
            existingIds.add(id);
            state.catalog.apps.push({
                id,
                slug,
                name: name.trim(),
                description,
                category,
                tags,
                icon,
                iconTone,
                origin: "managed",
                workspaces: [
                    createDefaultWorkspace(
                        name.trim(),
                        icon,
                        description,
                        createdAt,
                    ),
                ],
                createdAt,
                updatedAt: createdAt,
            });
        }
    }
    for (const legacyUser of legacyUsers) {
        for (const [workspaceId, rawMetadata] of Object.entries(
            legacyUser.workspaceMetadata,
        )) {
            let metadata;
            try {
                metadata = normalizeWorkspaceInput(rawMetadata);
            } catch {
                continue;
            }
            for (const app of state.catalog.apps) {
                const workspace = app.workspaces.find(
                    (item) => appWorkspaceId(app.id, item.key) === workspaceId,
                );
                if (!workspace) {
                    continue;
                }
                workspace.label = metadata.label;
                workspace.icon = metadata.icon;
                workspace.description = metadata.description;
                delete workspace.badge;
                delete workspace.badgeVariant;
                if (metadata.badge) {
                    workspace.badge = metadata.badge;
                    workspace.badgeVariant = metadata.badgeVariant ?? "neutral";
                }
                workspace.updatedAt = now;
                app.updatedAt = now;
                break;
            }
        }
    }
}
