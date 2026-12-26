const VERSION_PATTERN = /^(\d+)\.(\d+)\.(\d+)(?:[-+][0-9A-Za-z.-]+)?$/;

export function parseVersion(value) {
    if (typeof value !== "string") {
        return undefined;
    }
    const match = VERSION_PATTERN.exec(value.trim());
    if (!match) {
        return undefined;
    }
    return {
        major: Number(match[1]),
        minor: Number(match[2]),
        patch: Number(match[3]),
    };
}

export function isValidVersion(value) {
    return parseVersion(value) !== undefined;
}

function compareParsed(first, second) {
    if (first.major !== second.major) {
        return first.major - second.major;
    }
    if (first.minor !== second.minor) {
        return first.minor - second.minor;
    }
    return first.patch - second.patch;
}

export function compareVersions(first, second) {
    const left = parseVersion(first);
    const right = parseVersion(second);
    if (!left || !right) {
        throw new Error(`Cannot compare invalid versions "${first}" and "${second}".`);
    }
    return compareParsed(left, right);
}

function inBounds(version, lower, upper, upperInclusive) {
    if (compareParsed(version, lower) < 0) {
        return false;
    }
    const comparison = compareParsed(version, upper);
    return upperInclusive ? comparison <= 0 : comparison < 0;
}

function matchesComparator(version, comparator) {
    const trimmed = comparator.trim();
    if (trimmed.length === 0 || trimmed === "*" || trimmed === "x") {
        return true;
    }
    if (trimmed.startsWith("^")) {
        const base = parseVersion(trimmed.slice(1));
        if (!base) {
            throw new Error(`Invalid caret range "${trimmed}".`);
        }
        let upper;
        if (base.major > 0) {
            upper = { major: base.major + 1, minor: 0, patch: 0 };
        } else if (base.minor > 0) {
            upper = { major: 0, minor: base.minor + 1, patch: 0 };
        } else {
            upper = { major: 0, minor: 0, patch: base.patch + 1 };
        }
        return inBounds(version, base, upper, false);
    }
    if (trimmed.startsWith("~")) {
        const base = parseVersion(trimmed.slice(1));
        if (!base) {
            throw new Error(`Invalid tilde range "${trimmed}".`);
        }
        const upper = { major: base.major, minor: base.minor + 1, patch: 0 };
        return inBounds(version, base, upper, false);
    }
    const operatorMatch = /^(>=|<=|>|<|=)?(.+)$/.exec(trimmed);
    const operator = operatorMatch?.[1] ?? "=";
    const base = parseVersion(operatorMatch?.[2] ?? "");
    if (!base) {
        throw new Error(`Invalid version range "${trimmed}".`);
    }
    const comparison = compareParsed(version, base);
    switch (operator) {
        case ">=":
            return comparison >= 0;
        case "<=":
            return comparison <= 0;
        case ">":
            return comparison > 0;
        case "<":
            return comparison < 0;
        default:
            return comparison === 0;
    }
}

function matchesComparatorSet(version, comparatorSet) {
    const comparators = comparatorSet
        .split(/\s+/)
        .map((value) => value.trim())
        .filter(Boolean);
    if (comparators.length === 0) {
        return true;
    }
    return comparators.every((comparator) =>
        matchesComparator(version, comparator),
    );
}

export function isValidRange(range) {
    if (typeof range !== "string" || range.trim().length === 0) {
        return false;
    }
    try {
        satisfyVersion("0.0.0", range);
        return true;
    } catch {
        return false;
    }
}

export function satisfyVersion(version, range) {
    const parsed = parseVersion(version);
    if (!parsed) {
        throw new Error(`Invalid version "${version}".`);
    }
    if (typeof range !== "string" || range.trim().length === 0) {
        throw new Error("Range must be a non-empty string.");
    }
    const alternatives = range.split("||");
    return alternatives.some((alternative) =>
        matchesComparatorSet(parsed, alternative),
    );
}

export function hostSupportsRange(hostVersion, range) {
    return satisfyVersion(hostVersion, range);
}
