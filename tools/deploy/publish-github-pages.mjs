import path from "node:path";
import { parseCliArgs } from "../shared/cli/cli-args.mjs";
import { publishGithubPages } from "./github-pages/github-pages-publish.mjs";
import { workspaceRoot } from "./repository/git.mjs";

const PUBLISH_OPTION_DEFINITIONS = [
    {
        key: "target",
        flags: ["--target"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
    {
        key: "source",
        flags: ["--source"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
    {
        key: "tag",
        flags: ["--tag"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
];

function parseArguments(argv) {
    const options = parseCliArgs(argv, PUBLISH_OPTION_DEFINITIONS, {
        allowInlineValues: false,
    });
    if (!options.target || !/^[a-z0-9-]+$/.test(options.target)) {
        throw new Error("Provide a lowercase --target such as showcase.");
    }
    if (!options.source) {
        throw new Error("Provide the built artifact directory with --source.");
    }
    return options;
}

const options = parseArguments(process.argv.slice(2));
await publishGithubPages({
    target: options.target,
    sourceDirectory: path.resolve(workspaceRoot, options.source),
    tag: options.tag,
});
