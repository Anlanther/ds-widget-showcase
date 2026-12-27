import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { planForwardPorts } from "../rules/devcontainer-port-rules.mjs";

export async function syncDevContainerPorts(
    workspaceRoot,
    fixedEntries,
    { log = console.log } = {},
) {
    const devContainerPath = path.join(
        workspaceRoot,
        ".devcontainer",
        "devcontainer.json",
    );
    const devContainer = JSON.parse(await readFile(devContainerPath, "utf-8"));
    const { forwardPorts, changed, added } = planForwardPorts(
        devContainer,
        fixedEntries,
    );
    for (const { name, port } of added) {
        log(
            `[ports] Added ${port} (${name}) to .devcontainer/devcontainer.json forwardPorts.`,
        );
    }
    if (changed) {
        devContainer.forwardPorts = forwardPorts;
        await writeFile(
            devContainerPath,
            `${JSON.stringify(devContainer, null, 4)}\n`,
        );
    }
}
