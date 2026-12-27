import { parseCliArgs } from "../../shared/cli/cli-args.mjs";

const RELEASE_OPTION_DEFINITIONS = [
    {
        key: "descriptor",
        flags: ["--descriptor"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
    {
        key: "project",
        flags: ["--project"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
    {
        key: "version",
        flags: ["--version"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
    {
        key: "releaseId",
        flags: ["--release-id"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
    {
        key: "commit",
        flags: ["--commit"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
    {
        key: "evidence",
        flags: ["--evidence"],
        type: "list",
        defaultValue: [],
        missingValue: "allow",
        repeat: "append",
    },
    {
        key: "writeDescriptor",
        flags: ["--write-descriptor"],
        type: "boolean",
        defaultValue: false,
    },
    {
        key: "verifyOnly",
        flags: ["--verify-only"],
        type: "boolean",
        defaultValue: false,
    },
    {
        key: "registryRoot",
        flags: ["--registry-root"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
    {
        key: "buildRoot",
        flags: ["--build-root"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
];

export function parseReleaseArguments(argv) {
    return parseCliArgs(argv, RELEASE_OPTION_DEFINITIONS, {
        allowInlineValues: false,
    });
}
