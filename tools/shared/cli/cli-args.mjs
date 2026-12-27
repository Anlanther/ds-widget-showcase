const OPTION_TYPES = new Set(["string", "boolean", "list"]);

function normalizeDefinitions(definitions) {
    if (Array.isArray(definitions)) {
        return definitions;
    }
    return Object.entries(definitions).map(([key, descriptor]) => ({
        key,
        ...descriptor,
    }));
}

function readEnv(env, names) {
    for (const name of Array.isArray(names) ? names : [names]) {
        const value = env?.[name];
        if (typeof value === "string") {
            return value;
        }
    }
    return undefined;
}

function splitListValue(value) {
    return value
        .split(",")
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0);
}

function initialValue(descriptor, env) {
    if (descriptor.env !== undefined) {
        const value = readEnv(env, descriptor.env);
        if (value !== undefined) {
            return descriptor.type === "list" ? splitListValue(value) : value;
        }
    }
    return descriptor.defaultValue;
}

function setPath(target, key, value) {
    const segments = key.split(".");
    let current = target;
    for (const segment of segments.slice(0, -1)) {
        if (typeof current[segment] !== "object" || current[segment] === null) {
            current[segment] = {};
        }
        current = current[segment];
    }
    current[segments[segments.length - 1]] = value;
}

function applyValue(state, rawValue) {
    const descriptor = state.descriptor;
    if (descriptor.repeat === "append") {
        const existing = Array.isArray(state.value) ? state.value : [];
        state.value = [...existing, rawValue];
        state.cliSeen = true;
        return;
    }
    let value =
        descriptor.type === "list" ? splitListValue(rawValue) : rawValue;
    if (descriptor.repeat === "append-comma" && state.cliSeen) {
        value = `${state.value},${value}`;
    }
    state.value = value;
    state.cliSeen = true;
}

export function parseCliArgs(
    argv,
    definitions,
    { env = {}, allowInlineValues = true } = {},
) {
    const byFlag = new Map();
    const states = new Map();
    for (const descriptor of normalizeDefinitions(definitions)) {
        if (!OPTION_TYPES.has(descriptor.type)) {
            throw new Error(
                `Unknown CLI option type "${descriptor.type}" for "${descriptor.key}".`,
            );
        }
        for (const flag of descriptor.flags) {
            if (byFlag.has(flag)) {
                throw new Error(`Duplicate CLI flag "${flag}".`);
            }
            byFlag.set(flag, descriptor);
        }
        states.set(descriptor.key, {
            descriptor,
            value: initialValue(descriptor, env),
            cliSeen: false,
        });
    }

    for (let index = 0; index < argv.length; index += 1) {
        const argument = argv[index];
        if (!argument.startsWith("--")) {
            throw new Error(`Unknown argument "${argument}".`);
        }
        let flag = argument;
        let inlineValue;
        if (allowInlineValues) {
            const separator = argument.indexOf("=");
            if (separator >= 0) {
                flag = argument.slice(0, separator);
                inlineValue = argument.slice(separator + 1);
            }
        }
        const descriptor = byFlag.get(flag);
        if (!descriptor) {
            throw new Error(`Unknown argument "${argument}".`);
        }
        const state = states.get(descriptor.key);
        if (descriptor.type === "boolean") {
            state.value = true;
            state.cliSeen = true;
            continue;
        }
        let rawValue = inlineValue;
        if (rawValue === undefined) {
            const next = argv[index + 1];
            if (
                next === undefined &&
                (descriptor.missingValue ?? "error") === "error"
            ) {
                throw new Error(`Missing value for ${flag}.`);
            }
            rawValue = next;
            index += 1;
        }
        applyValue(state, rawValue);
    }

    const result = {};
    for (const state of states.values()) {
        setPath(result, state.descriptor.key, state.value);
    }
    return result;
}
