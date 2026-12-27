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
    const requiredPorts = new Map(fixedEntries);
    let changed = !Array.isArray(devContainer.forwardPorts);
    const added = [];
    for (const [name, port] of requiredPorts) {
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
