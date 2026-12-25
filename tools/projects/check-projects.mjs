import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkCompositions } from "./composition-checks.mjs";
import { checkOwnership } from "./ownership-checks.mjs";
import {
    buildCodeownersContent,
    readProjectRegistry,
    validateCodeowners,
} from "./project-registry.mjs";
import {
    checkSharedPackageCoverage,
    checkWidgetMetadata,
} from "./widget-metadata-checks.mjs";
import { loadWorkspaceInventory } from "./widget-inventory.mjs";

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

const writeCodeowners = process.argv.includes("--write-codeowners");
const errors = [];

const inventory = loadWorkspaceInventory(workspaceRoot);
errors.push(...inventory.errors);

const { registry, errors: registryErrors } = readProjectRegistry(workspaceRoot);
errors.push(...registryErrors);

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

if (writeCodeowners && errors.length === 0) {
    const content = buildCodeownersContent({
        registry,
        projects: inventory.projects,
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

console.log(
    `[projects] Project registry, ownership tags, widget catalogue and CODEOWNERS are consistent: ${registry.size} project${registry.size === 1 ? "" : "s"}, ${inventory.widgets.length} widget remote${inventory.widgets.length === 1 ? "" : "s"}, ${compositionResult.count} composition${compositionResult.count === 1 ? "" : "s"}.`,
);
