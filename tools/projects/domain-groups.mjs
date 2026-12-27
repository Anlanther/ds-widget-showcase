import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DOMAIN_ID_SET } from "./domains.mjs";
import { isNonEmptyString, isRecord } from "../shared/validation/validation.mjs";

export const DEFAULT_WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function validateGroup(group, errors) {
    if (!isRecord(group)) {
        errors.push("widgetGroups entries must be objects.");
        return null;
    }
    const id = group["id"];
    const name = group["name"];
    const description = group["description"];
    let valid = true;
    if (!isNonEmptyString(id) || !KEBAB_CASE.test(id)) {
        errors.push("widgetGroups[].id must be a kebab-case string.");
        valid = false;
    }
    if (!isNonEmptyString(name)) {
        errors.push("widgetGroups[].name must be a non-empty string.");
        valid = false;
    }
    if (!isNonEmptyString(description)) {
        errors.push("widgetGroups[].description must be a non-empty string.");
        valid = false;
    }
    return valid ? { id, name, description } : null;
}

export function validateDomainGroupRecord(record, fileName) {
    const errors = [];
    if (!isRecord(record)) {
        return ["Domain group record must be a JSON object."];
    }
    if (record["schemaVersion"] !== 1) {
        errors.push("schemaVersion must be 1.");
    }
    const domainId = record["domainId"];
    if (!isNonEmptyString(domainId) || !DOMAIN_ID_SET.has(domainId)) {
        errors.push("domainId must be a known domain identifier.");
    } else if (fileName !== `${domainId}.json`) {
        errors.push(`fileName must be ${domainId}.json.`);
    }
    const rawGroups = record["widgetGroups"];
    if (!Array.isArray(rawGroups) || rawGroups.length === 0) {
        errors.push("widgetGroups must be a non-empty array.");
        return errors;
    }
    const seen = new Set();
    for (const rawGroup of rawGroups) {
        const group = validateGroup(rawGroup, errors);
        if (!group) {
            continue;
        }
        if (seen.has(group.id)) {
            errors.push(`Duplicate widget group "${group.id}".`);
        }
        seen.add(group.id);
    }
    return errors;
}

export function readDomainGroupRegistry(
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
) {
    const directory = path.join(workspaceRoot, "configuration", "domains");
    const groupsByDomain = new Map();
    const records = new Map();
    const errors = [];
    if (!fs.existsSync(directory)) {
        return { groupsByDomain, records, errors };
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
                `configuration/domains/${fileName} is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
            );
            continue;
        }
        const recordErrors = validateDomainGroupRecord(record, fileName);
        for (const error of recordErrors) {
            errors.push(`configuration/domains/${fileName}: ${error}`);
        }
        if (recordErrors.length > 0) {
            continue;
        }
        const groups = new Map(
            record.widgetGroups.map((group) => [group.id, group]),
        );
        records.set(record.domainId, record);
        groupsByDomain.set(record.domainId, groups);
    }
    return { groupsByDomain, records, errors };
}

export function loadDomainGroupRegistry(
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
) {
    const { groupsByDomain, errors } = readDomainGroupRegistry(workspaceRoot);
    if (errors.length > 0) {
        throw new Error(
            `Domain group registry is invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    return groupsByDomain;
}

export function domainGroupIds(groupsByDomain, domainId) {
    return Array.from(groupsByDomain.get(domainId)?.keys() ?? []).sort();
}
