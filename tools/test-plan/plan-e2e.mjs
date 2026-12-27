import path from "node:path";
import { fileURLToPath } from "node:url";
import { gitChangedPaths } from "./git/git-changed-paths.mjs";
import { parseArguments, printPlanSummary, runPlan } from "./plan/plan-cli.mjs";
import { filterPlan } from "./plan/plan-filter.mjs";
import { loadPlanReadModel } from "./plan/plan-loader.mjs";
import { resolvePlan } from "./plan/plan-resolver.mjs";

export const DEFAULT_WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

export function resolveE2ePlan({
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
    changedPaths = [],
    full = false,
} = {}) {
    return resolvePlan(loadPlanReadModel(workspaceRoot), {
        changedPaths,
        full,
    });
}

function main() {
    const options = parseArguments(process.argv.slice(2));
    const changedPaths =
        options.changed ??
        gitChangedPaths(DEFAULT_WORKSPACE_ROOT, options.base, options.head);
    const basePlan = resolveE2ePlan({
        changedPaths,
        full: options.full || Boolean(options.suite),
    });
    const plan = filterPlan(basePlan, options.suite);
    if (options.json) {
        console.log(JSON.stringify(plan, null, 2));
    } else {
        printPlanSummary(plan);
    }
    if (options.run) {
        runPlan(DEFAULT_WORKSPACE_ROOT, plan);
    }
}

if (
    process.argv[1] &&
    path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
    main();
}
