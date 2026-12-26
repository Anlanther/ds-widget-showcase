export const fallbackRule = {
    apply(changed, _readModel, selection) {
        if (changed.startsWith("tests/")) {
            selection.addFull(`${changed} is an unclassified test path`);
        } else if (changed.startsWith("configuration/apps/")) {
            selection.addFull(`${changed} changes app configuration`);
        } else {
            selection.addFull(`${changed} is an unknown path`);
        }
        return true;
    },
};
