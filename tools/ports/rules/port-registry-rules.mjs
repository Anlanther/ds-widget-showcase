export function isValidPort(port) {
    return Number.isInteger(port) && port > 0 && port <= 65535;
}

export function portFromUrl(value) {
    try {
        const port = Number(new URL(value).port);
        return Number.isInteger(port) ? port : NaN;
    } catch {
        return NaN;
    }
}

export function isPortInRange(port, widgetRange) {
    return (
        Number.isInteger(port) &&
        port >= widgetRange.start &&
        port <= widgetRange.end
    );
}

function reportDuplicatePorts(entries, issues) {
    const seen = new Map();
    for (const [name, port] of entries) {
        if (!seen.has(port)) {
            seen.set(port, name);
            continue;
        }
        issues.push(
            `Port ${port} is assigned to both "${seen.get(port)}" and "${name}" in tools/ports/ports.json.`,
        );
    }
}

export function validatePortRegistry({ fixedEntries, widgetRange }) {
    const issues = [];
    for (const [name, port] of fixedEntries) {
        if (!isValidPort(port)) {
            issues.push(
                `Port registry entry "${name}" has invalid port "${port}" in tools/ports/ports.json.`,
            );
        }
    }
    reportDuplicatePorts(fixedEntries, issues);

    if (
        !isValidPort(widgetRange.start) ||
        !isValidPort(widgetRange.end) ||
        widgetRange.start > widgetRange.end
    ) {
        issues.push(
            `Widget port range ${widgetRange.start}-${widgetRange.end} is invalid in tools/ports/ports.json.`,
        );
    }
    for (const [name, port] of fixedEntries) {
        if (isPortInRange(port, widgetRange)) {
            issues.push(
                `Reserved port ${port} for "${name}" overlaps the widget port range ${widgetRange.start}-${widgetRange.end}.`,
            );
        }
    }
    return issues;
}
