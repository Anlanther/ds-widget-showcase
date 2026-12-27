export const directSpecRule = {
    apply(changed, readModel, selection) {
        const suite = readModel.suiteBySpec.get(changed);
        if (!suite) {
            return false;
        }
        selection.addSuite(suite.suiteId, `${changed} changed directly`);
        return true;
    },
};
