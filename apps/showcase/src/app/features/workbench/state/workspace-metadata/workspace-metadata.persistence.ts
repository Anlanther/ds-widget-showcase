import { HttpClient } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import { firstValueFrom } from "rxjs";
import { isWorkspaceBadgeVariant } from "../../constants/workspace-editor.constants";
import type { WorkspaceMetadata } from "../../models/workbench.model";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

function parseWorkspaceMetadata(value: unknown): WorkspaceMetadata | undefined {
    if (!isRecord(value)) {
        return undefined;
    }
    const label = value["label"];
    const icon = value["icon"];
    const description = value["description"];
    const badge = value["badge"];
    const badgeVariant = value["badgeVariant"];
    if (
        !isNonEmptyString(label) ||
        !isNonEmptyString(icon) ||
        typeof description !== "string" ||
        (badge !== undefined && typeof badge !== "string") ||
        (badgeVariant !== undefined && !isWorkspaceBadgeVariant(badgeVariant))
    ) {
        return undefined;
    }
    const trimmedBadge = badge?.trim();
    const metadata: WorkspaceMetadata = {
        label: label.trim(),
        icon: icon.trim(),
        description: description.trim(),
    };
    if (trimmedBadge) {
        return {
            ...metadata,
            badge: trimmedBadge,
            badgeVariant: badgeVariant ?? "neutral",
        };
    }
    return metadata;
}

export function parseWorkspaceMetadataMap(
    value: unknown,
): ReadonlyMap<string, WorkspaceMetadata> {
    const result = new Map<string, WorkspaceMetadata>();
    if (!isRecord(value)) {
        return result;
    }
    for (const [workspaceId, rawMetadata] of Object.entries(value)) {
        if (!isNonEmptyString(workspaceId)) {
            continue;
        }
        const metadata = parseWorkspaceMetadata(rawMetadata);
        if (metadata) {
            result.set(workspaceId, metadata);
        }
    }
    return result;
}

export function serializeWorkspaceMetadataMap(
    metadataByWorkspace: ReadonlyMap<string, WorkspaceMetadata>,
): Record<string, WorkspaceMetadata> {
    const serialized: Record<string, WorkspaceMetadata> = {};
    for (const [workspaceId, metadata] of metadataByWorkspace) {
        serialized[workspaceId] = metadata;
    }
    return serialized;
}

@Service()
export class WorkspaceMetadataPersistence {
    private readonly http = inject(HttpClient);

    async load(): Promise<ReadonlyMap<string, WorkspaceMetadata>> {
        const payload = await firstValueFrom(
            this.http.get<unknown>("/api/me/workspace-metadata"),
        );
        return parseWorkspaceMetadataMap(payload);
    }

    async save(
        metadataByWorkspace: ReadonlyMap<string, WorkspaceMetadata>,
    ): Promise<void> {
        await firstValueFrom(
            this.http.put<unknown>(
                "/api/me/workspace-metadata",
                serializeWorkspaceMetadataMap(metadataByWorkspace),
            ),
        );
    }
}
