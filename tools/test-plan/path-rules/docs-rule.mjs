export const docsRule = {
    apply(changed, _readModel, selection) {
        if (
            changed.startsWith("docs/") ||
            (changed.endsWith(".md") && !changed.startsWith("configuration/"))
        ) {
            selection.addReason(`${changed} -> documentation only`);
            return true;
        }
        return false;
    },
};
