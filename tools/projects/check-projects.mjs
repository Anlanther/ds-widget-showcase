import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readAppCategoryRegistry } from "./records/app-categories.mjs";
import { checkCompositions } from "./composition/composition-checks.mjs";
import { readLaunchGates } from "./launch/launch-gates.mjs";
import { checkOwnership } from "./ownership/ownership-checks.mjs";
import { readPilotMeasurements } from "./pilot-measurements.mjs";
import {
    buildCodeownersContent,
    readProjectRegistry,
    validateCodeowners,
} from "./project-registry.mjs";
import {
    checkSharedPackageCoverage,
    checkWidgetMetadata,
} from "./widgets/widget-metadata-checks.mjs";
import { loadWorkspaceInventory } from "./widget-inventory.mjs";
import {
    readWidgetLifecycleRegistry,
    validateWidgetLifecycle,
} from "./widgets/widget-lifecycle.mjs";

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

const writeCodeowners = process.argv.includes("--write-codeowners");
const errors = [];

const inventory = loadWorkspaceInventory(workspaceRoot);
errors.push(...inventory.errors);

const categoryRegistry = readAppCategoryRegistry(workspaceRoot);
errors.push(...categoryRegistry.errors);

const { registry, errors: registryErrors } = readProjectRegistry(workspaceRoot);
errors.push(...registryErrors);

const { records: widgetLifecycle, errors: widgetLifecycleErrors } =
    readWidgetLifecycleRegistry(workspaceRoot);
errors.push(...widgetLifecycleErrors);
errors.push(...validateWidgetLifecycle(inventory, widgetLifecycle));

errors.push(...checkOwnership(inventory, registry));
errors.push(
    ...checkWidgetMetadata(
        inventory.widgets,
        new Set(inventory.messageWireValues),
    ),
);
errors.push(...checkSharedPackageCoverage(workspaceRoot, registry));

const compositionResult = checkCompositions(workspaceRoot, inventory, registry);
errors.push(...compositionResult.errors);

const launchGateResult = readLaunchGates(workspaceRoot, { registry });
errors.push(...launchGateResult.errors);

const measurementResult = readPilotMeasurements(workspaceRoot, {
    registry,
    inventory,
    definitions: compositionResult.definitions,
});
errors.push(...measurementResult.errors);

if (writeCodeowners && errors.length === 0) {
    const content = buildCodeownersContent({
        registry,
        projects: inventory.projects,
        appOwners: compositionResult.appOwners,
    });
    const codeownersPath = path.join(workspaceRoot, ".github", "CODEOWNERS");
    fs.mkdirSync(path.dirname(codeownersPath), { recursive: true });
    fs.writeFileSync(codeownersPath, content, "utf8");
    console.log(`[projects] Wrote .github/CODEOWNERS.`);
}

if (!writeCodeowners) {
    errors.push(
        ...validateCodeowners({
            workspaceRoot,
            registry,
            projects: inventory.projects,
            appOwners: compositionResult.appOwners,
        }),
    );
}

if (errors.length > 0) {
    console.error("[projects] Project registry check failed:");
    for (const error of errors) {
        console.error(`  - ${error}`);
    }
    process.exit(1);
}

const gateCount = launchGateResult.launchGates?.gates?.length ?? 0;
console.log(
    `[projects] Project registry, ownership tags, widget catalogue, widget lifecycle, launch gates, pilot measurements and CODEOWNERS are consistent: ${registry.size} project${registry.size === 1 ? "" : "s"}, ${inventory.widgets.length} widget remote${inventory.widgets.length === 1 ? "" : "s"}, ${widgetLifecycle.size} lifecycle record${widgetLifecycle.size === 1 ? "" : "s"}, ${compositionResult.count} composition${compositionResult.count === 1 ? "" : "s"}, ${gateCount} launch gate${gateCount === 1 ? "" : "s"}.`,
);
