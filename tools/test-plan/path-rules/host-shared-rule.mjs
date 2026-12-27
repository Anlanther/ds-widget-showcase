const HOST_RUNTIME_PREFIXES = [
    "apps/showcase/src/app/core/",
    "apps/showcase/src/app/features/",
    "apps/showcase/src/app/app.",
    "apps/showcase/public/",
];

const HOST_RUNTIME_FILES = [
    "apps/showcase/project.json",
    "apps/showcase/src/main.ts",
    "apps/showcase/src/index.html",
    "apps/showcase/src/styles.scss",
];

const SHARED_RUNTIME_PREFIXES = [
    "libs/interop/",
    "libs/shared-state/",
    "libs/widget-frame/",
    "libs/date-service/",
    "libs/design-system/",
    "libs/testing-utils/",
    "tools/module-federation/",
];

function isHostOrShared(changed) {
    return (
        HOST_RUNTIME_PREFIXES.some((prefix) => changed.startsWith(prefix)) ||
        HOST_RUNTIME_FILES.includes(changed) ||
        SHARED_RUNTIME_PREFIXES.some((prefix) => changed.startsWith(prefix))
    );
}

export const hostSharedRule = {
    apply(changed, _readModel, selection) {
        if (!isHostOrShared(changed)) {
            return false;
        }
        const reason = `${changed} changes the host or shared runtime`;
        selection.addAllTiers(["impacted", "visual"], reason);
        selection.addAllWidgetE2e(reason);
        return true;
    },
};
