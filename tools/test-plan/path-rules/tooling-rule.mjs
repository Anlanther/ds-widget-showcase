const DEPLOY_PREFIX = "tools/deploy/";
const RELEASES_PREFIX = "tools/releases/";

const RUNTIME_FULL_PREFIXES = [
    "tools/local-backend/",
    "tools/local-widget-host/",
    "tools/local-dev/",
    "tools/shared/",
];

const RUNTIME_FULL_FILES = ["tools/date-service.mjs"];

const PURE_TOOLING_PREFIXES = [
    "tools/docs-check/",
    "tools/ports/",
    "tools/projects/",
    "tools/test-plan/",
    "tools/widget-plugin/",
];

const PURE_TOOLING_FILES = [
    "tools/check-tool-module-size.mjs",
    "tools/check-tool-module-size.test.mjs",
];

function matchesPrefix(changed, prefixes) {
    return prefixes.some((prefix) => changed.startsWith(prefix));
}

function isRootToolingTestFile(changed) {
    return /^tools\/[^/]+\.test\.mjs$/.test(changed);
}

export const toolingRule = {
    apply(changed, _readModel, selection) {
        if (!changed.startsWith("tools/")) {
            return false;
        }
        if (changed.startsWith(DEPLOY_PREFIX)) {
            const reason = `${changed} changes deployment tooling`;
            selection.addSuite("deployment", reason);
            selection.addSuite("storybook", reason);
            selection.addSuite("release", reason);
            return true;
        }
        if (changed.startsWith(RELEASES_PREFIX)) {
            selection.addAllTiers(
                ["release"],
                `${changed} changes release tooling`,
            );
            return true;
        }
        if (
            matchesPrefix(changed, RUNTIME_FULL_PREFIXES) ||
            RUNTIME_FULL_FILES.includes(changed)
        ) {
            selection.addFull(`${changed} changes runtime tooling`);
            return true;
        }
        if (
            matchesPrefix(changed, PURE_TOOLING_PREFIXES) ||
            PURE_TOOLING_FILES.includes(changed) ||
            isRootToolingTestFile(changed)
        ) {
            selection.addReason(`${changed} -> tooling only`);
            return true;
        }
        return false;
    },
};
