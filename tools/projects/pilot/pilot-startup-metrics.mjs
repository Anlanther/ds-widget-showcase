import {
    isNonEmptyString,
    isNonNegativeInteger,
    isPositiveInteger,
    isRecord,
} from "../../shared/validation/validation.mjs";
import { fileExists } from "../records/release-paths.mjs";

export function validateCatalogueStartupRequests(startup, workspaceRoot) {
    if (startup === undefined) {
        return [];
    }
    if (!isRecord(startup)) {
        return ["metrics.catalogueStartupRequests must be an object."];
    }
    const errors = [];
    if (
        !isPositiveInteger(startup["catalogueRequests"]) ||
        !isPositiveInteger(startup["budgetCatalogueRequests"]) ||
        startup["catalogueRequests"] > startup["budgetCatalogueRequests"]
    ) {
        errors.push(
            "metrics.catalogueStartupRequests must declare positive integer catalogueRequests and budgetCatalogueRequests with catalogueRequests <= budgetCatalogueRequests.",
        );
    }
    if (
        !isNonNegativeInteger(startup["usedRemoteEntryRequests"]) ||
        !isNonNegativeInteger(startup["unusedRemoteEntryRequests"]) ||
        !isNonNegativeInteger(startup["budgetUnusedRemoteEntryRequests"]) ||
        startup["unusedRemoteEntryRequests"] >
            startup["budgetUnusedRemoteEntryRequests"]
    ) {
        errors.push(
            "metrics.catalogueStartupRequests must declare non-negative remote entry counts within budgetUnusedRemoteEntryRequests.",
        );
    }
    if (!fileExists(workspaceRoot, startup["source"])) {
        errors.push(
            "metrics.catalogueStartupRequests.source must reference an existing evidence file.",
        );
    }
    if (!isNonEmptyString(startup["command"])) {
        errors.push(
            "metrics.catalogueStartupRequests.command must be a non-empty string.",
        );
    }
    return errors;
}
