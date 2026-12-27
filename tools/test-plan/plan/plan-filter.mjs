export function filterPlan(plan, suiteIds) {
    if (!suiteIds || suiteIds.length === 0 || suiteIds.includes("all")) {
        return plan;
    }
    const wanted = new Set(suiteIds);
    return {
        ...plan,
        suites: plan.suites.filter((suite) => wanted.has(suite.suiteId)),
        widgetE2e: plan.widgetE2e.filter((target) =>
            wanted.has(target.projectName),
        ),
        reasons: [
            ...plan.reasons,
            `explicit suite filter: ${[...wanted].join(", ")}`,
        ],
    };
}
