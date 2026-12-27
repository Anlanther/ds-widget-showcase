import { workspaceRoot } from "../local-widget-host/discovery/widget-discovery.mjs";
import { syncDevContainerPorts } from "./checks/devcontainer-sync.mjs";
import { checkPorts } from "./checks/port-checks.mjs";
import { FIXED_PORTS } from "./ports.mjs";

async function main() {
    const fix = process.argv.includes("--fix");
    const { issues, fixedCount, widgetCount } = await checkPorts(workspaceRoot);

    if (fix) {
        await syncDevContainerPorts(workspaceRoot, Object.entries(FIXED_PORTS));
    }

    if (issues.length > 0) {
        console.error("[ports] Port registry check failed:");
        for (const issue of issues) {
            console.error(`  - ${issue}`);
        }
        process.exit(1);
    }

    console.log(
        `[ports] Port registry is consistent: ${fixedCount} reserved ports, ${widgetCount} widget remote${widgetCount === 1 ? "" : "s"}.`,
    );
}

if (import.meta.main) {
    await main();
}
