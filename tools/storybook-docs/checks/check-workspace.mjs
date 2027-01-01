import { checkDesignSystemStories } from "./check-design-system-stories.mjs";
import { checkWidgetDocs } from "./check-widget-docs.mjs";
import { checkWidgetStories } from "./check-widget-stories.mjs";
import { toPosixPath } from "../support/workspace-files.mjs";

export function checkStorybookDocs(workspaceRoot) {
    const errors = [];
    checkDesignSystemStories(workspaceRoot, errors);
    checkWidgetStories(workspaceRoot, errors);
    checkWidgetDocs(workspaceRoot, errors);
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
