import path from "node:path";

const starts = (changed, patterns) => patterns.some((prefix) => changed.startsWith(prefix));

function fullRule(patterns, reason) {
    return (changed, _model, selection) => {
        if (!starts(changed, patterns)) return false;
        selection.addFull(`${changed} ${reason}`);
        return true;
    };
}

function tierRule(patterns, tiers, reason) {
    return (changed, _model, selection) => {
        if (!starts(changed, patterns)) return false;
        selection.addAllTiers(tiers, `${changed} ${reason}`);
        return true;
    };
}

function suiteRule(patterns, suiteIds, reason) {
    return (changed, _model, selection) => {
        if (!starts(changed, patterns)) return false;
        for (const suiteId of suiteIds) selection.addSuite(suiteId, `${changed} ${reason}`);
        return true;
    };
}

function isConfigurationDocsPath(changed) {
    return changed.startsWith("configuration/") && changed.split("/").slice(1, -1).includes("docs");
}

function docsRule(changed, _model, selection) {
    if (changed.startsWith("docs/") || (changed.endsWith(".md") && (!changed.startsWith("configuration/") || isConfigurationDocsPath(changed)))) {
        selection.addReason(`${changed} -> documentation only`);
        return true;
    }
    return false;
}

const TEST_INFRA_PREFIXES = ["tests/fixtures/", "tests/models/", "tests/pages/", "tests/utils/"];

function testInfrastructureRule(changed, _model, selection) {
    if (changed.startsWith(".github/workflows/")) {
        selection.addReason(`${changed} -> workflow only`);
        return true;
    }
    if (starts(changed, TEST_INFRA_PREFIXES) || changed.startsWith("playwright")) {
        selection.addFull(`${changed} changes shared test or CI infrastructure`);
        return true;
    }
    return false;
}

const globalConfigRule = fullRule(["configuration/ports/", "configuration/projects/", "configuration/domains/", "apps/showcase/public/module-federation.manifest.json"], "changes global workspace identity or inventory");

function directSpecRule(changed, model, selection) {
    const suite = model.suiteBySpec.get(changed);
    if (!suite) return false;
    selection.addSuite(suite.suiteId, `${changed} changed directly`);
    return true;
}

const RUNTIME_FULL_PREFIXES = ["tools/local-backend/", "tools/local-widget-host/", "tools/local-dev/", "tools/shared/"];
const PURE_TOOLING_PREFIXES = ["tools/docs-check/", "tools/ports/", "tools/projects/", "tools/test-plan/", "tools/widget-plugin/"];
const PURE_TOOLING_FILES = ["tools/check-tool-module-size.mjs", "tools/check-tool-module-size.test.mjs"];

function toolingRule(changed, _model, selection) {
    if (!changed.startsWith("tools/")) return false;
    if (changed.startsWith("tools/deploy/")) {
        const reason = `${changed} changes deployment tooling`;
        for (const suiteId of ["deployment", "storybook", "release"]) selection.addSuite(suiteId, reason);
        return true;
    }
    if (changed.startsWith("tools/releases/")) {
        selection.addAllTiers(["release"], `${changed} changes release tooling`);
        return true;
    }
    if (starts(changed, RUNTIME_FULL_PREFIXES) || changed === "tools/date-service.mjs") {
        selection.addFull(`${changed} changes runtime tooling`);
        return true;
    }
    if (starts(changed, PURE_TOOLING_PREFIXES) || PURE_TOOLING_FILES.includes(changed) || /^tools\/[^/]+\.test\.mjs$/.test(changed)) {
        selection.addReason(`${changed} -> tooling only`);
        return true;
    }
    return false;
}

const shellRule = suiteRule(["apps/showcase/src/app/shell/", "apps/showcase/src/app/features/workbench/"], ["shell", "mobile", "visual", "catalog", "interop", "widget-lifecycle"], "changes the shell or workbench");

const HOST_RUNTIME_PREFIXES = ["apps/showcase/src/app/core/", "apps/showcase/src/app/features/", "apps/showcase/src/app/app.", "apps/showcase/public/"];
const HOST_RUNTIME_FILES = ["apps/showcase/project.json", "apps/showcase/src/main.ts", "apps/showcase/src/index.html", "apps/showcase/src/styles.scss"];
const SHARED_RUNTIME_PREFIXES = ["libs/interop/", "libs/shared-state/", "libs/widget-frame/", "libs/date-service/", "libs/design-system/", "libs/testing-utils/", "tools/module-federation/"];

function hostSharedRule(changed, _model, selection) {
    if (!starts(changed, HOST_RUNTIME_PREFIXES) && !HOST_RUNTIME_FILES.includes(changed) && !starts(changed, SHARED_RUNTIME_PREFIXES)) return false;
    const reason = `${changed} changes the host or shared runtime`;
    selection.addAllTiers(["impacted", "visual"], reason);
    selection.addAllWidgetE2e(reason);
    return true;
}

const releaseRule = tierRule(["configuration/releases/", "configuration/environments/", "configuration/host/", "configuration/launch-gates.json", "configuration/measurements/"], ["release"], "changes the release surface");

function lifecycleRule(changed, model, selection) {
    if (!changed.startsWith("configuration/widgets/") || !changed.endsWith(".json")) return false;
    const projectId = model.widgetTypeToProject.get(path.basename(changed, ".json"));
    const reason = `${changed} changes lifecycle record`;
    if (projectId) selection.addSuitesForProject(projectId, reason);
    selection.addSuiteForSpec("tests/widgets/widget-lifecycle.spec.ts", reason);
    return true;
}

function widgetRule(changed, model, selection) {
    const widgetDirectory = [...model.widgetDirectoryToProject.keys()].find((directory) => changed === directory || changed.startsWith(`${directory}/`));
    if (!widgetDirectory) return false;
    const projectId = model.widgetDirectoryToProject.get(widgetDirectory);
    const reason = `${changed} changes widget ${widgetDirectory}`;
    selection.addSuitesForProject(projectId, reason);
    for (const target of model.widgetE2eTargets) {
        if (target.directory === widgetDirectory) selection.addWidgetE2e(target, reason);
    }
    return true;
}

function libraryRule(changed, model, selection) {
    if (changed.startsWith("libs/widget-kit/")) {
        const sharedPackage = model.sharedPackages.find((candidate) => changed === candidate.path || changed.startsWith(`${candidate.path}/`));
        if (sharedPackage) {
            const reason = `${changed} changes shared package ${sharedPackage.package}`;
            const consumers = sharedPackage.consumerSuites ?? [];
            for (const spec of consumers) selection.addSuiteForSpec(spec, reason);
            if (consumers.length === 0) selection.addSuitesForProject(sharedPackage.ownerProjectId, reason);
            return true;
        }
    }
    const libraryDirectory = [...model.projectsByDirectory.keys()].find((directory) => directory.startsWith("libs/") && (changed === directory || changed.startsWith(`${directory}/`)));
    if (!libraryDirectory) return false;
    selection.addSuitesForProject(model.projectsByDirectory.get(libraryDirectory), `${changed} changes library ${libraryDirectory}`);
    return true;
}

function fallbackRule(changed, _model, selection) {
    if (changed.startsWith("tests/")) selection.addFull(`${changed} is an unclassified test path`);
    else if (changed.startsWith("configuration/apps/")) selection.addFull(`${changed} changes app configuration`);
    else selection.addFull(`${changed} is an unknown path`);
    return true;
}

export const PATH_RULES = [docsRule, testInfrastructureRule, globalConfigRule, directSpecRule, toolingRule, shellRule, hostSharedRule, releaseRule, lifecycleRule, widgetRule, libraryRule, fallbackRule];
