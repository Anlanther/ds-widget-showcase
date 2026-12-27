import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DateService } from "../../date-service.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";

export const DEFAULT_WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../..",
);

export const WIDGET_LIFECYCLE_STATUSES = [
    "experimental",
    "active",
    "deprecated",
    "retired",
];

export const WIDGET_DISPOSITIONS = ["replace", "merge", "remove"];

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const STATUS_SET = new Set(WIDGET_LIFECYCLE_STATUSES);
const DISPOSITION_SET = new Set(WIDGET_DISPOSITIONS);

function validDate(value) {
    return (
        typeof value === "string" &&
        ISO_DATE.test(value) &&
        DateService.isValid(`${value}T00:00:00Z`)
    );
}

function validateDisposition(value, status, errors) {
    if (status === "active" || status === "experimental") {
        if (value !== undefined) {
            errors.push(
                "lifecycle.disposition is only valid when deprecated or retired.",
            );
        }
        return;
    }
    if (!isRecord(value)) {
        errors.push(
            "lifecycle.disposition is required when status is deprecated or retired.",
        );
        return;
    }
    const kind = value["kind"];
    const targetWidgetType = value["targetWidgetType"];
    const targetDate = value["targetDate"];
    if (typeof kind !== "string" || !DISPOSITION_SET.has(kind)) {
        errors.push(
            "lifecycle.disposition.kind must be replace, merge or remove.",
        );
        return;
    }
    if (kind === "remove") {
        if (targetWidgetType !== undefined) {
            errors.push(
                "lifecycle.disposition.targetWidgetType is not allowed for remove.",
            );
        }
    } else if (
        !isNonEmptyString(targetWidgetType) ||
        !KEBAB_CASE.test(targetWidgetType)
    ) {
        errors.push(
            "lifecycle.disposition.targetWidgetType must be a widget type for replace or merge.",
        );
    }
    if (targetDate !== undefined && !validDate(targetDate)) {
        errors.push("lifecycle.disposition.targetDate must use YYYY-MM-DD.");
    }
}

export function validateWidgetLifecycleRecord(record, fileName) {
    const errors = [];
    if (!isRecord(record)) {
        return ["Widget lifecycle record must be a JSON object."];
    }
    if (record["schemaVersion"] !== 1) {
        errors.push("schemaVersion must be 1.");
    }
    const widgetType = record["widgetType"];
    if (!isNonEmptyString(widgetType) || !KEBAB_CASE.test(widgetType)) {
        errors.push("widgetType must be a kebab-case string.");
    } else if (fileName !== `${widgetType}.json`) {
        errors.push(`fileName must be ${widgetType}.json.`);
    }
    const lifecycle = record["lifecycle"];
    if (!isRecord(lifecycle)) {
        errors.push("lifecycle must be an object.");
        return errors;
    }
    const status = lifecycle["status"];
    if (typeof status !== "string" || !STATUS_SET.has(status)) {
        errors.push(
            `lifecycle.status must be one of ${WIDGET_LIFECYCLE_STATUSES.join(", ")}.`,
        );
    }
    if (lifecycle["since"] !== undefined && !validDate(lifecycle["since"])) {
        errors.push("lifecycle.since must use YYYY-MM-DD.");
    }
    if (lifecycle["reviewBy"] !== undefined) {
        if (!validDate(lifecycle["reviewBy"])) {
            errors.push("lifecycle.reviewBy must use YYYY-MM-DD.");
        }
    } else if (
        status === "experimental" ||
        status === "active" ||
        status === "deprecated"
    ) {
        errors.push(
            "lifecycle.reviewBy is required unless the widget is retired.",
        );
    }
    if (
        lifecycle["notes"] !== undefined &&
        typeof lifecycle["notes"] !== "string"
    ) {
        errors.push("lifecycle.notes must be a string.");
    }
    if (typeof status === "string" && STATUS_SET.has(status)) {
        validateDisposition(lifecycle["disposition"], status, errors);
    }
    return errors;
}

export function readWidgetLifecycleRegistry(
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
) {
    const directory = path.join(workspaceRoot, "configuration", "widgets");
    const records = new Map();
    const errors = [];
    if (!fs.existsSync(directory)) {
        return {
            records,
            errors: ["configuration/widgets directory is missing."],
        };
    }
    for (const fileName of fs
        .readdirSync(directory)
        .filter((name) => name.endsWith(".json"))
        .sort()) {
        const filePath = path.join(directory, fileName);
        let record;
        try {
            record = JSON.parse(fs.readFileSync(filePath, "utf8"));
        } catch (error) {
            errors.push(
                `configuration/widgets/${fileName} is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
            );
            continue;
        }
        const recordErrors = validateWidgetLifecycleRecord(record, fileName);
        for (const error of recordErrors) {
            errors.push(`configuration/widgets/${fileName}: ${error}`);
        }
        if (recordErrors.length === 0) {
            records.set(record.widgetType, record);
        }
    }
    return { records, errors };
}

export function validateWidgetLifecycle(inventory, records) {
    const errors = [];
    const widgetTypes = new Set(
        inventory.widgets.map((widget) => widget.metadata.type),
    );
    for (const widgetType of widgetTypes) {
        if (!records.has(widgetType)) {
            errors.push(
                `Widget "${widgetType}" has no configuration/widgets/${widgetType}.json lifecycle record.`,
            );
        }
    }
    for (const [widgetType, record] of records) {
        if (!widgetTypes.has(widgetType)) {
            errors.push(
                `configuration/widgets/${widgetType}.json does not match a widget remote.`,
            );
            continue;
        }
        const lifecycle = record.lifecycle;
        const disposition = lifecycle.disposition;
        if (!disposition || !disposition.targetWidgetType) {
            continue;
        }
        if (disposition.targetWidgetType === widgetType) {
            errors.push(
                `configuration/widgets/${widgetType}.json: disposition target cannot reference the widget itself.`,
            );
            continue;
        }
        if (!records.has(disposition.targetWidgetType)) {
            errors.push(
                `configuration/widgets/${widgetType}.json: disposition target "${disposition.targetWidgetType}" has no lifecycle record.`,
            );
            continue;
        }
        const targetStatus = records.get(disposition.targetWidgetType).lifecycle
            .status;
        if (targetStatus === "deprecated" || targetStatus === "retired") {
            errors.push(
                `configuration/widgets/${widgetType}.json: disposition target "${disposition.targetWidgetType}" must be active or experimental.`,
            );
        }
    }
    return errors;
}

export function loadWidgetLifecycleRegistry(
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
) {
    const { records, errors } = readWidgetLifecycleRegistry(workspaceRoot);
    if (errors.length > 0) {
        throw new Error(
            `Widget lifecycle registry is invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    return records;
}
