const GLOBAL_CONFIG_PREFIXES = [
    "configuration/ports/",
    "configuration/projects/",
    "configuration/domains/",
    "apps/showcase/public/module-federation.manifest.json",
];

export const globalConfigRule = {
    apply(changed, _readModel, selection) {
        if (
            !GLOBAL_CONFIG_PREFIXES.some((prefix) => changed.startsWith(prefix))
        ) {
            return false;
        }
        selection.addFull(
            `${changed} changes global workspace identity or inventory`,
        );
        return true;
    },
};
