import { workspaceRoot } from "../deploy/repository/git.mjs";
import { parseReleaseArguments } from "./publishing/publish-release-options.mjs";
import { reportPublishRelease } from "./publishing/publish-release-cli.mjs";
import { runPublishRelease } from "./publishing/publish-release-use-case.mjs";

function main() {
    const options = parseReleaseArguments(process.argv.slice(2));
    const workspaceRootPath = workspaceRoot;
    const result = runPublishRelease({ options, workspaceRootPath });
    const exitCode = reportPublishRelease(result, workspaceRootPath);
    if (exitCode !== 0) {
        process.exit(exitCode);
    }
}

if (import.meta.main) {
    main();
}
