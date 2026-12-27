function splitSelection(values) {
    return values
        .flatMap((value) => value.split(","))
        .map((value) => value.trim())
        .filter((value) => value.length > 0);
}

function readOption(argv, names) {
    const values = [];
    for (let index = 0; index < argv.length; index += 1) {
        const argument = argv[index];
        for (const name of names) {
            if (argument === name) {
                const next = argv[index + 1];
                if (next && !next.startsWith("--")) {
                    values.push(next);
                    index += 1;
                }
                break;
            }
            if (argument.startsWith(`${name}=`)) {
                values.push(argument.slice(`${name}=`.length));
                break;
            }
        }
    }
    return values;
}

export function parseWidgetSelection(
    argv = process.argv.slice(2),
    environment = process.env,
) {
    const widgetValues = readOption(argv, ["--widgets"]);
    if (widgetValues.length === 0 && environment["LOCAL_WIDGETS"]) {
        widgetValues.push(environment["LOCAL_WIDGETS"]);
    }
    const projectValues = readOption(argv, ["--projects", "--project"]);
    if (projectValues.length === 0 && environment["LOCAL_PROJECTS"]) {
        projectValues.push(environment["LOCAL_PROJECTS"]);
    }
    const domainValues = readOption(argv, ["--domains", "--domain"]);
    if (domainValues.length === 0 && environment["LOCAL_DOMAINS"]) {
        domainValues.push(environment["LOCAL_DOMAINS"]);
    }
    return {
        widgets: splitSelection(widgetValues),
        projects: splitSelection(projectValues),
        domains: splitSelection(domainValues),
    };
}

function wantsAll(selection) {
    return (
        selection.length === 0 ||
        selection.some((value) => {
            const normalized = value.toLowerCase();
            return normalized === "all" || normalized === "*";
        })
    );
}

function matchesWidget(widget, normalized) {
    return [
        widget.directory,
        widget.relativePath,
        widget.path,
        widget.project,
        widget.container,
        widget.widgetType,
    ].some((candidate) => candidate.toLowerCase() === normalized);
}

export function selectWidgets(widgets, selection) {
    const widgetSelection = selection.widgets ?? [];
    const projectSelection = selection.projects ?? [];
    const domainSelection = selection.domains ?? [];
    const selectsEverything =
        (widgetSelection.length === 0 &&
            projectSelection.length === 0 &&
            domainSelection.length === 0) ||
        (widgetSelection.length > 0 && wantsAll(widgetSelection)) ||
        (projectSelection.length > 0 && wantsAll(projectSelection)) ||
        (domainSelection.length > 0 && wantsAll(domainSelection));
    if (selectsEverything) {
        return widgets;
    }

    const selected = [];
    const unknownWidgets = [];
    const unknownProjects = [];
    const unknownDomains = [];
    const add = (widget) => {
        if (!selected.includes(widget)) {
            selected.push(widget);
        }
    };

    for (const requested of widgetSelection) {
        const normalized = requested.toLowerCase();
        const matches = widgets.filter((widget) =>
            matchesWidget(widget, normalized),
        );
        if (matches.length === 0) {
            unknownWidgets.push(requested);
            continue;
        }
        for (const match of matches) {
            add(match);
        }
    }

    const projectIds = new Set(widgets.map((widget) => widget.projectId));
    for (const requested of projectSelection) {
        const normalized = requested.toLowerCase();
        const matches = widgets.filter(
            (widget) => widget.projectId.toLowerCase() === normalized,
        );
        if (!projectIds.has(requested) && matches.length === 0) {
            unknownProjects.push(requested);
            continue;
        }
        for (const match of matches) {
            add(match);
        }
    }

    const domainIds = new Set(widgets.map((widget) => widget.domainId));
    for (const requested of domainSelection) {
        const normalized = requested.toLowerCase();
        const matches = widgets.filter(
            (widget) => widget.domainId.toLowerCase() === normalized,
        );
        if (matches.length === 0) {
            unknownDomains.push(requested);
            continue;
        }
        for (const match of matches) {
            add(match);
        }
    }

    if (
        unknownWidgets.length > 0 ||
        unknownProjects.length > 0 ||
        unknownDomains.length > 0
    ) {
        const problems = [];
        if (unknownWidgets.length > 0) {
            problems.push(
                `unknown widget selection: ${unknownWidgets.join(", ")}`,
            );
        }
        if (unknownProjects.length > 0) {
            problems.push(
                `unknown project selection: ${unknownProjects.join(", ")}`,
            );
        }
        if (unknownDomains.length > 0) {
            problems.push(
                `unknown domain selection: ${unknownDomains.join(", ")}`,
            );
        }
        const availableWidgets =
            widgets
                .map(
                    (widget) =>
                        `${widget.relativePath} (${widget.project}, ${widget.projectId})`,
                )
                .join(", ") || "(none)";
        const availableProjects = [...projectIds].sort().join(", ") || "(none)";
        const availableDomains = [...domainIds].sort().join(", ") || "(none)";
        throw new Error(
            `${problems.join("; ")}. Available widgets: ${availableWidgets}. Available projects: ${availableProjects}. Available domains: ${availableDomains}.`,
        );
    }
    return selected;
}
