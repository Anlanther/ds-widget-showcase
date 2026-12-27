const SHELL_PREFIXES = [
    "apps/showcase/src/app/shell/",
    "apps/showcase/src/app/features/workbench/",
];

const SHELL_SUITE_IDS = [
    "shell",
    "mobile",
    "visual",
    "catalog",
    "interop",
    "widget-lifecycle",
];

/**
 * The shell and workbench render every app tab, workspace, and widget
 * placement, so they select the root suites that mount the shell instead of
 * every impacted suite and widget-local target.
 * Host bootstrap, routes, federation, and per-widget behavior stay with
 * `hostSharedRule` and `widgetRule`.
 */
export const shellRule = {
    apply(changed, _readModel, selection) {
        if (!SHELL_PREFIXES.some((prefix) => changed.startsWith(prefix))) {
            return false;
        }
        const reason = `${changed} changes the shell or workbench`;
        for (const suiteId of SHELL_SUITE_IDS) {
            selection.addSuite(suiteId, reason);
        }
        return true;
    },
};
