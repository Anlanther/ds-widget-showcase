import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checkStorybookDocs } from "./checks/check-workspace.mjs";

export { checkStorybookDocs };

function formatError(error) {
    return `[storybook-docs] ${error.file}:${error.line} ${error.message}`;
}

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

if (
    process.argv[1] &&
    import.meta.url === pathToFileURL(process.argv[1]).href
) {
    const errors = checkStorybookDocs(workspaceRoot);
    if (errors.length > 0) {
        console.error("[storybook-docs] Storybook convention check failed:");
        for (const error of errors) {
            console.error(`  ${formatError(error)}`);
        }
        process.exitCode = 1;
    } else {
        console.log(
            "[storybook-docs] Design system stories, showcase component stories, widget-kit component stories, widget stories, widget docs and catalog pages match the conventions.",
        );
    }
}
