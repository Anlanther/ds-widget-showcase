function isConfigurationDocsPath(changed) {
    if (!changed.startsWith("configuration/")) {
        return false;
    }
    return changed.split("/").slice(1, -1).includes("docs");
}

export const docsRule = {
    apply(changed, _readModel, selection) {
        if (
            changed.startsWith("docs/") ||
            (changed.endsWith(".md") &&
                (!changed.startsWith("configuration/") ||
                    isConfigurationDocsPath(changed)))
        ) {
            selection.addReason(`${changed} -> documentation only`);
            return true;
        }
        return false;
    },
};
