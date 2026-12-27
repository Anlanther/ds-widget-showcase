import { DateService } from "../../date-service.mjs";
import { loadHostProfile } from "../../releases/records/host-profile.mjs";
import { isRecord } from "../../shared/validation/validation.mjs";
import {
    buildSeedCatalogues,
    createSeedReleaseRecords,
} from "./release-seed-state.mjs";
import {
    normalizeStoredAudit,
    normalizeStoredEntries,
    normalizeStoredPointers,
    normalizeStoredReleases,
} from "./release-record-normalizers.mjs";
import { normalizeStoredCatalogues } from "./release-catalogue-normalizer.mjs";

export function normalizeReleaseState(value) {
    const seed = createSeedReleaseRecords();
    const releasesResult = normalizeStoredReleases(
        isRecord(value) ? value["releases"] : undefined,
        seed.releases,
    );
    const pointersResult = normalizeStoredPointers(
        isRecord(value) ? value["releasePointers"] : undefined,
        seed.releasePointers,
    );
    const disabledResult = normalizeStoredEntries(
        isRecord(value) ? value["disabledWidgets"] : undefined,
    );
    const auditResult = normalizeStoredAudit(
        isRecord(value) ? value["releaseAudit"] : undefined,
    );
    let hostProfile;
    try {
        hostProfile = loadHostProfile();
    } catch {
        hostProfile = seed.configuration.hostProfile;
    }
    const seedCatalogues = buildSeedCatalogues({
        configuration: seed.configuration,
        releases: releasesResult.record,
        releasePointers: pointersResult.record,
        disabledWidgets: disabledResult.record,
    });
    const cataloguesResult = normalizeStoredCatalogues({
        value: isRecord(value) ? value["catalogues"] : undefined,
        releases: releasesResult.record,
        releasePointers: pointersResult.record,
        disabledWidgets: disabledResult.record,
        seedCatalogues,
        hostProfile,
        nowIso: DateService.nowISO(),
    });
    const changed =
        releasesResult.changed ||
        pointersResult.changed ||
        disabledResult.changed ||
        auditResult.changed ||
        cataloguesResult.changed;
    return {
        records: {
            releases: releasesResult.record,
            releasePointers: pointersResult.record,
            catalogues: cataloguesResult.record,
            disabledWidgets: disabledResult.record,
            releaseAudit: auditResult.record,
        },
        changed,
    };
}
