import { checkCatalogPages } from "./check-catalog-pages.mjs";
import { checkDesignSystemStories } from "./check-design-system-stories.mjs";
import { checkShowcaseStories } from "./check-showcase-stories.mjs";
import { checkWidgetDocs } from "./check-widget-docs.mjs";
import { checkWidgetKitStories } from "./check-widget-kit-stories.mjs";
import { checkWidgetStories } from "./check-widget-stories.mjs";
import { toPosixPath } from "../support/workspace-files.mjs";

export function checkStorybookDocs(workspaceRoot) {
    const errors = [];
    checkDesignSystemStories(workspaceRoot, errors);
    checkShowcaseStories(workspaceRoot, errors);
    checkWidgetKitStories(workspaceRoot, errors);
    checkWidgetStories(workspaceRoot, errors);
    checkWidgetDocs(workspaceRoot, errors);
    checkCatalogPages(workspaceRoot, errors);
    return errors
        .map((error) => ({
            ...error,
            file: toPosixPath(error.file),
        }))
        .sort(
            (first, second) =>
                first.file.localeCompare(second.file) ||
                first.line - second.line ||
                first.message.localeCompare(second.message),
        );
}
