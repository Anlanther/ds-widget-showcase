const TEST_INFRA_PREFIXES = [
    "tests/fixtures/",
    "tests/models/",
    "tests/pages/",
    "tests/utils/",
];

export const testInfrastructureRule = {
    apply(changed, _readModel, selection) {
        if (
            TEST_INFRA_PREFIXES.some((prefix) => changed.startsWith(prefix)) ||
            changed.startsWith("playwright") ||
            changed.startsWith(".github/workflows/")
        ) {
            selection.addFull(
                `${changed} changes shared test or CI infrastructure`,
            );
            return true;
        }
        return false;
    },
};
