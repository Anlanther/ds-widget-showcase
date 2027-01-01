import { parseCliArgs } from "../../shared/cli/cli-args.mjs";
import { MOCK_ENVIRONMENT } from "../environments/mock-widget-environment.mjs";

const DEPLOY_OPTION_DEFINITIONS = [
    {
        key: "environment",
        flags: ["--environment"],
        type: "string",
        env: "WIDGET_DEPLOY_ENVIRONMENT",
        defaultValue: MOCK_ENVIRONMENT,
    },
    {
        key: "selection.domain",
        flags: ["--domain", "--domains"],
        type: "string",
        env: "WIDGET_DEPLOY_DOMAIN",
        defaultValue: "",
        repeat: "append-comma",
    },
    {
        key: "selection.project",
        flags: ["--project", "--projects"],
        type: "string",
        env: "WIDGET_DEPLOY_PROJECT",
        defaultValue: "",
        repeat: "append-comma",
    },
    {
        key: "selection.app",
        flags: ["--app", "--apps"],
        type: "string",
        env: "WIDGET_DEPLOY_APP",
        defaultValue: "",
        repeat: "append-comma",
    },
    {
        key: "selection.widgetGroup",
        flags: ["--widget-group", "--widget-groups"],
        type: "string",
        env: "WIDGET_DEPLOY_WIDGET_GROUP",
        defaultValue: "",
        repeat: "append-comma",
    },
    {
        key: "selection.widget",
        flags: ["--widget", "--widgets"],
        type: "string",
        env: "WIDGET_DEPLOY_WIDGET",
        defaultValue: "",
        repeat: "append-comma",
    },
    {
        key: "version",
        flags: ["--version"],
        type: "string",
        env: "WIDGET_DEPLOY_VERSION",
        defaultValue: "",
    },
    {
        key: "reason",
        flags: ["--reason"],
        type: "string",
        env: "WIDGET_DEPLOY_REASON",
        defaultValue: "",
    },
    {
        key: "plan",
        flags: ["--plan"],
        type: "string",
        defaultValue: null,
    },
    {
        key: "githubOutput",
        flags: ["--github-output"],
        type: "boolean",
        defaultValue: false,
    },
    {
        key: "githubSummary",
        flags: ["--github-summary"],
        type: "boolean",
        defaultValue: false,
    },
    {
        key: "json",
        flags: ["--json"],
        type: "boolean",
        defaultValue: false,
    },
];

export function parseArguments(argv, env = process.env) {
    return parseCliArgs(argv, DEPLOY_OPTION_DEFINITIONS, { env });
}
