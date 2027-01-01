import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export function parseForwardedPort(entry) {
    if (typeof entry === "number") {
        return entry;
    }
    if (typeof entry === "string") {
        const trimmed = entry.trim();
        if (/^\d+$/.test(trimmed)) {
            return Number(trimmed);
        }
        const match = trimmed.match(/:(\d+)$/);
        if (match) {
            return Number(match[1]);
        }
    }
    return NaN;
}

function compareForwardedPorts(first, second) {
    const firstPort = parseForwardedPort(first);
    const secondPort = parseForwardedPort(second);
    if (Number.isFinite(firstPort) && Number.isFinite(secondPort)) {
        return firstPort - secondPort;
    }
    return String(first).localeCompare(String(second));
}

export function planForwardPorts(devContainer, fixedEntries) {
    const forwarded = Array.isArray(devContainer.forwardPorts)
        ? [...devContainer.forwardPorts]
        : [];
    const forwardedPorts = new Set(
        forwarded
            .map(parseForwardedPort)
            .filter((port) => Number.isFinite(port)),
    );
    let changed = !Array.isArray(devContainer.forwardPorts);
    const added = [];
    for (const [name, port] of fixedEntries) {
        if (!forwardedPorts.has(port)) {
            forwarded.push(port);
            forwardedPorts.add(port);
            changed = true;
            added.push({ name, port });
        }
    }
    if (changed) {
        forwarded.sort(compareForwardedPorts);
    }
    return { forwardPorts: forwarded, changed, added };
}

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
