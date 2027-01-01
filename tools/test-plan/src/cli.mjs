import { spawnSync } from "node:child_process";
import { parseCliArgs } from "../../shared/cli/cli-args.mjs";

const PLAN_OPTION_DEFINITIONS = [
    { key: "base", flags: ["--base"], type: "string", defaultValue: "origin/main", missingValue: "allow" },
    { key: "head", flags: ["--head"], type: "string", defaultValue: null, missingValue: "allow" },
    { key: "changed", flags: ["--changed"], type: "list", defaultValue: null, missingValue: "allow" },
    { key: "suite", flags: ["--suite"], type: "list", defaultValue: null, missingValue: "allow" },
    { key: "full", flags: ["--full"], type: "boolean", defaultValue: false },
    { key: "json", flags: ["--json"], type: "boolean", defaultValue: false },
    { key: "run", flags: ["--run"], type: "boolean", defaultValue: false },
];

export function parseArguments(argv) {
    return parseCliArgs(argv, PLAN_OPTION_DEFINITIONS, {
        allowInlineValues: false,
    });
}

export function gitChangedPaths(workspaceRoot, base, head) {
    const range = head ? `${base}...${head}` : `${base}...HEAD`;
    const result = spawnSync("git", ["diff", "--name-only", range], {
        cwd: workspaceRoot,
        encoding: "utf8",
    });
    if (result.status !== 0) {
        return [];
    }
    return result.stdout
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
}

export function printPlanSummary(plan) {
    console.log("[test-plan] E2E plan");
    console.log(`Changed paths: ${plan.changedPaths.length}`);
    console.log(
        `Suites: ${plan.suites.map((suite) => suite.suiteId).join(", ") || "(none)"}`,
    );
    console.log(
        `Widget-local e2e: ${plan.widgetE2e.map((target) => target.projectName).join(", ") || "(none)"}`,
    );
    for (const reason of plan.reasons) {
        console.log(`  - ${reason}`);
    }
}

function runCommand(workspaceRoot, command) {
    const result = spawnSync(command, {
        cwd: workspaceRoot,
        stdio: "inherit",
        shell: true,
        env: { ...process.env, NX_TUI: "false" },
    });
    if (result.status !== 0) {
        process.exit(result.status ?? 1);
    }
}

export function runPlan(workspaceRoot, plan) {
    for (const suite of plan.suites) {
        runCommand(workspaceRoot, suite.command);
    }
    for (const target of plan.widgetE2e) {
        runCommand(
            workspaceRoot,
            target.command ?? `npx nx run ${target.projectName}:e2e`,
        );
    }
}
