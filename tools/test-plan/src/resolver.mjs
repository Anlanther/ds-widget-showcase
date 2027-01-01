import { toPosixPath } from "../../shared/text/text.mjs";
import { toPlanSuite } from "./catalog.mjs";
import { PATH_RULES } from "./rules.mjs";

function createSelection(readModel) {
    const { suites, widgetE2eTargets, suiteBySpec } = readModel;
    const selectedSuites = new Set();
    const selectedWidgetE2e = new Set();
    const reasons = [];
    const addSuite = (suiteId, reason) => {
        if (!suites.has(suiteId)) {
            return;
        }
        selectedSuites.add(suiteId);
        reasons.push(`${reason} -> ${suiteId}`);
    };
    const addSuitesForProject = (projectId, reason, tiers = ["impacted"]) => {
        for (const suite of suites.values()) {
            if (suite.owners.has(projectId) && tiers.includes(suite.tier)) {
                addSuite(suite.suiteId, `${reason} (${projectId})`);
            }
        }
    };
    const addSuiteForSpec = (spec, reason) => {
        const suite = suiteBySpec.get(spec);
        if (suite) {
            addSuite(suite.suiteId, `${reason} (${spec})`);
        }
    };
    const addAllTiers = (tiers, reason) => {
        for (const suite of suites.values()) {
            if (tiers.includes(suite.tier)) {
                addSuite(suite.suiteId, reason);
            }
        }
    };
    const addWidgetE2e = (target, reason) => {
        selectedWidgetE2e.add(target.projectName);
        reasons.push(`${reason} -> ${target.projectName}:e2e`);
    };
    const addAllWidgetE2e = (reason) => {
        for (const target of widgetE2eTargets) {
            addWidgetE2e(target, reason);
        }
    };
    const addFull = (reason) => {
        for (const suite of suites.values()) {
            addSuite(suite.suiteId, reason);
        }
        addAllWidgetE2e(reason);
    };
    const addReason = (reason) => {
        reasons.push(reason);
    };
    return {
        addSuite,
        addSuitesForProject,
        addSuiteForSpec,
        addAllTiers,
        addWidgetE2e,
        addAllWidgetE2e,
        addFull,
        addReason,
        selectedSuites,
        selectedWidgetE2e,
        reasons,
    };
}

export function resolvePlan(
    readModel,
    { changedPaths = [], full = false } = {},
) {
    const selection = createSelection(readModel);
    if (full) {
        selection.addFull("full run requested");
    } else if (changedPaths.length === 0) {
        selection.addReason("no changed paths");
    }
    for (const rawPath of changedPaths) {
        const changed = toPosixPath(rawPath).replace(/^\.\//, "");
        for (const rule of PATH_RULES) {
            if (rule(changed, readModel, selection)) {
                break;
            }
        }
    }
    const selected = [...selection.selectedSuites]
        .map((suiteId) => toPlanSuite(readModel.suites.get(suiteId)))
        .sort((first, second) => first.suiteId.localeCompare(second.suiteId));
    return {
        full,
        changedPaths,
        suites: selected,
        widgetE2e: readModel.widgetE2eTargets.filter((target) =>
            selection.selectedWidgetE2e.has(target.projectName),
        ),
        reasons: selection.reasons,
    };
}

export function filterPlan(plan, suiteIds) {
    if (!suiteIds || suiteIds.length === 0 || suiteIds.includes("all")) {
        return plan;
    }
    const wanted = new Set(suiteIds);
    return {
        ...plan,
        suites: plan.suites.filter((suite) => wanted.has(suite.suiteId)),
        widgetE2e: plan.widgetE2e.filter((target) =>
            wanted.has(target.projectName),
        ),
        reasons: [
            ...plan.reasons,
            `explicit suite filter: ${[...wanted].join(", ")}`,
        ],
    };
}
