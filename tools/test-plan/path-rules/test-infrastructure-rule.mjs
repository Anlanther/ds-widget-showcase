import { findPathExclusion } from "./path-exclusions.mjs";

const TEST_INFRA_PREFIXES = [
    "tests/fixtures/",
    "tests/models/",
    "tests/pages/",
    "tests/utils/",
];

export const testInfrastructureRule = {
    apply(changed, _readModel, selection) {
        const exclusion = findPathExclusion(changed);
        if (exclusion) {
            selection.addReason(`${changed} -> ${exclusion.reason}`);
            return true;
        }
        if (
            TEST_INFRA_PREFIXES.some((prefix) => changed.startsWith(prefix)) ||
            changed.startsWith("playwright")
        ) {
            selection.addFull(
                `${changed} changes shared test or CI infrastructure`,
            );
            return true;
        }
        return false;
    },
};
