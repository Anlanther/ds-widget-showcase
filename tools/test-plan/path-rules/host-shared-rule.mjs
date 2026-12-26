const HOST_AND_SHARED_PREFIXES = [
    "apps/showcase/",
    "libs/interop/",
    "libs/shared-state/",
    "libs/widget-frame/",
    "libs/design-system",
    "libs/date-service/",
    "tools/local-backend/",
    "tools/local-widget-host/",
    "tools/module-federation/",
    "tools/projects/",
    "tools/ports/",
    "tools/docs-check/",
    "tools/local-dev/",
];

export const hostSharedRule = {
    apply(changed, _readModel, selection) {
        if (
            !HOST_AND_SHARED_PREFIXES.some((prefix) =>
                changed.startsWith(prefix),
            )
        ) {
            return false;
        }
        const reason = `${changed} changes the host or shared runtime`;
        selection.addAllTiers(["impacted", "visual"], reason);
        selection.addAllWidgetE2e(reason);
        return true;
    },
};
