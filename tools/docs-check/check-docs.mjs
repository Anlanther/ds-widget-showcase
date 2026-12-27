import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checkRepository } from "./checks/check-repository.mjs";

export { checkRepository };

function formatError(error) {
    return `[docs] ${error.file}:${error.line} ${error.message}`;
}

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

if (
    process.argv[1] &&
    import.meta.url === pathToFileURL(process.argv[1]).href
) {
    const errors = checkRepository(workspaceRoot);
    if (errors.length > 0) {
        console.error("[docs] Documentation check failed:");
        for (const error of errors) {
            console.error(`  ${formatError(error)}`);
        }
        process.exitCode = 1;
    } else {
        console.log(
            "[docs] Documentation indexes, links and Markdown style are consistent.",
        );
    }
}
