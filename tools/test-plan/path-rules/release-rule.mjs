const RELEASE_PREFIXES = [
    "configuration/releases/",
    "configuration/environments/",
    "configuration/host/",
    "tools/releases/",
    "configuration/launch-gates.json",
    "configuration/measurements/",
];

export const releaseRule = {
    apply(changed, _readModel, selection) {
        if (!RELEASE_PREFIXES.some((prefix) => changed.startsWith(prefix))) {
            return false;
        }
        selection.addAllTiers(
            ["release"],
            `${changed} changes the release surface`,
        );
        return true;
    },
};
