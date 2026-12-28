import type {
    DisabledWidgetDetails,
    EnvironmentReleaseDetails,
    ProjectReleaseDetails,
    ReleaseDataEnvironment,
    ReleaseWidgetDetails,
} from "../models/release-details.model";

type UnknownRecord = Record<string, unknown>;

interface ReleasePointerRecord {
    readonly projectId: string;
    readonly releaseId: string;
    readonly revision: number | null;
    readonly previousReleaseId: string | null;
    readonly updatedAt: string | null;
    readonly updatedBy: string | null;
    readonly reason: string | null;
}

interface ReleaseDescriptorRecord {
    readonly buildCommit: string | null;
    readonly widgets: readonly ReleaseWidgetDetails[];
    readonly testEvidenceCount: number;
}

interface CatalogueMetadataRecord {
    readonly catalogueRevision: number | null;
    readonly generatedAt: string | null;
}

function isRecord(value: unknown): value is UnknownRecord {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireRecord(value: unknown, label: string): UnknownRecord {
    if (!isRecord(value)) {
        throw new Error(`The ${label} response was invalid.`);
    }
    return value;
}

function requireString(value: unknown, label: string): string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(`The ${label} response was invalid.`);
    }
    return value.trim();
}

function optionalString(value: unknown, label: string): string | null {
    if (value === undefined || value === null) {
        return null;
    }
    if (typeof value !== "string") {
        throw new Error(`The ${label} response was invalid.`);
    }
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
}

function optionalInteger(value: unknown, label: string): number | null {
    if (value === undefined || value === null) {
        return null;
    }
    if (
        typeof value !== "number" ||
        !Number.isInteger(value) ||
        value < 0
    ) {
        throw new Error(`The ${label} response was invalid.`);
    }
    return value;
}

function parsePointers(
    value: unknown,
    environment: ReleaseDataEnvironment,
): readonly ReleasePointerRecord[] {
    const payload = requireRecord(value, "release pointers");
    if (payload["environment"] !== environment) {
        throw new Error("The release pointers response was for another environment.");
    }
    const rawPointers = payload["pointers"];
    if (!Array.isArray(rawPointers)) {
        throw new Error("The release pointers response was invalid.");
    }
    return rawPointers.map((rawPointer) => {
        const pointer = requireRecord(rawPointer, "release pointers");
        return {
            projectId: requireString(pointer["projectId"], "release pointers"),
            releaseId: requireString(pointer["releaseId"], "release pointers"),
            revision: optionalInteger(pointer["revision"], "release pointers"),
            previousReleaseId: optionalString(
                pointer["previousReleaseId"],
                "release pointers",
            ),
            updatedAt: optionalString(
                pointer["updatedAt"],
                "release pointers",
            ),
            updatedBy: optionalString(
                pointer["updatedBy"],
                "release pointers",
            ),
            reason: optionalString(pointer["reason"], "release pointers"),
        };
    });
}

function parseDescriptors(
    value: unknown,
): ReadonlyMap<string, ReleaseDescriptorRecord> {
    if (!Array.isArray(value)) {
        throw new Error("The release descriptors response was invalid.");
    }
    const descriptors = new Map<string, ReleaseDescriptorRecord>();
    for (const rawDescriptor of value) {
        const descriptor = requireRecord(
            rawDescriptor,
            "release descriptors",
        );
        const projectId = requireString(
            descriptor["projectId"],
            "release descriptors",
        );
        const releaseId = requireString(
            descriptor["releaseId"],
            "release descriptors",
        );
        const rawWidgets = descriptor["widgets"];
        const widgets = Array.isArray(rawWidgets)
            ? rawWidgets.map((rawWidget) => {
                  const widget = requireRecord(rawWidget, "release descriptors");
                  return {
                      widgetType: requireString(
                          widget["widgetType"],
                          "release descriptors",
                      ),
                      version: requireString(
                          widget["version"],
                          "release descriptors",
                      ),
                  };
              })
            : [];
        const rawEvidence = descriptor["testEvidence"];
        const testEvidenceCount = Array.isArray(rawEvidence)
            ? rawEvidence.length
            : 0;
        descriptors.set(`${projectId}::${releaseId}`, {
            buildCommit: optionalString(
                descriptor["buildCommit"],
                "release descriptors",
            ),
            widgets,
            testEvidenceCount,
        });
    }
    return descriptors;
}

function parseDisabledWidgets(
    value: unknown,
    environment: ReleaseDataEnvironment,
): readonly DisabledWidgetDetails[] {
    const payload = requireRecord(value, "disabled widgets");
    if (payload["environment"] !== environment) {
        throw new Error("The disabled widgets response was for another environment.");
    }
    const rawEntries = payload["entries"];
    if (!Array.isArray(rawEntries)) {
        throw new Error("The disabled widgets response was invalid.");
    }
    return rawEntries
        .map((rawEntry) => {
            const entry = requireRecord(rawEntry, "disabled widgets");
            return {
                widgetType: requireString(
                    entry["widgetType"],
                    "disabled widgets",
                ),
                projectId: optionalString(
                    entry["projectId"],
                    "disabled widgets",
                ),
                releaseId: optionalString(
                    entry["releaseId"],
                    "disabled widgets",
                ),
                reason: optionalString(entry["reason"], "disabled widgets"),
                disabledAt: optionalString(
                    entry["disabledAt"],
                    "disabled widgets",
                ),
                disabledBy: optionalString(
                    entry["disabledBy"],
                    "disabled widgets",
                ),
            };
        })
        .sort(
            (first, second) =>
                first.widgetType.localeCompare(second.widgetType) ||
                (first.projectId ?? "").localeCompare(second.projectId ?? ""),
        );
}

function parseCatalogueMetadata(
    value: unknown,
    environment: ReleaseDataEnvironment,
): CatalogueMetadataRecord {
    const payload = requireRecord(value, "catalogue snapshot");
    if (payload["environment"] !== environment) {
        throw new Error("The catalogue snapshot response was for another environment.");
    }
    const rawRevision = payload["catalogueRevision"];
    if (
        typeof rawRevision !== "number" ||
        !Number.isInteger(rawRevision) ||
        rawRevision < 0
    ) {
        throw new Error("The catalogue snapshot response was invalid.");
    }
    return {
        catalogueRevision: rawRevision,
        generatedAt: optionalString(
            payload["generatedAt"],
            "catalogue snapshot",
        ),
    };
}

export function parseEnvironmentReleaseDetails(
    environment: ReleaseDataEnvironment,
    pointersPayload: unknown,
    releasesPayload: unknown,
    disabledPayload: unknown,
    cataloguePayload: unknown,
): EnvironmentReleaseDetails {
    const pointers = parsePointers(pointersPayload, environment);
    const descriptors = parseDescriptors(releasesPayload);
    const disabledWidgets = parseDisabledWidgets(disabledPayload, environment);
    const catalogue = parseCatalogueMetadata(cataloguePayload, environment);
    const releases: ProjectReleaseDetails[] = pointers
        .map((pointer) => {
            const descriptor = descriptors.get(
                `${pointer.projectId}::${pointer.releaseId}`,
            );
            return {
                ...pointer,
                buildCommit: descriptor?.buildCommit ?? null,
                widgets: descriptor?.widgets ?? [],
                testEvidenceCount: descriptor?.testEvidenceCount ?? 0,
                missingDescriptor: descriptor === undefined,
            };
        })
        .sort((first, second) =>
            first.projectId.localeCompare(second.projectId),
        );
    return {
        environment,
        catalogueRevision: catalogue.catalogueRevision,
        generatedAt: catalogue.generatedAt,
        releases,
        disabledWidgets,
    };
}
