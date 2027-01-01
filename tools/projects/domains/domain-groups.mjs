import fs from "node:fs";
import path from "node:path";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import {
    DEFAULT_WORKSPACE_ROOT,
    isKebabCase,
    parseJson,
} from "../support/workspace.mjs";

export const DOMAIN_IDS = [
    "core",
    "investment-research",
    "portfolio-management",
    "trading-execution",
    "asset-servicing",
    "investor-servicing",
    "advisory-guidance",
    "client-onboarding",
    "client-relationship-management",
    "client-reporting",
    "product-fund-lifecycle",
    "distribution-marketing",
    "stewardship",
    "compliance",
    "financial-crime",
    "risk-management",
    "regulatory-reporting",
    "finance-accounting",
    "treasury-capital",
    "people-rewards",
    "data-governance",
    "analytics-reporting",
    "workflow-automation",
    "records-document-management",
    "internal-audit-assurance",
    "facilities-workplace",
    "technology-service-management",
];
export const DOMAIN_ID_SET = new Set(DOMAIN_IDS);

function validateGroup(group, errors) {
    if (!isRecord(group)) {
        errors.push("widgetGroups entries must be objects.");
        return null;
    }
    const { id, name, description } = group;
    let valid = true;
    if (!isNonEmptyString(id) || !isKebabCase(id)) {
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
    if (!isRecord(record)) {
        return ["Domain group record must be a JSON object."];
    }
    const errors = [];
    if (record.schemaVersion !== 1) {
        errors.push("schemaVersion must be 1.");
    }
    const { domainId, widgetGroups } = record;
    if (!isNonEmptyString(domainId) || !DOMAIN_ID_SET.has(domainId)) {
        errors.push("domainId must be a known domain identifier.");
    } else if (fileName !== `${domainId}.json`) {
        errors.push(`fileName must be ${domainId}.json.`);
    }
    if (!Array.isArray(widgetGroups) || widgetGroups.length === 0) {
        errors.push("widgetGroups must be a non-empty array.");
        return errors;
    }
    const seen = new Set();
    for (const rawGroup of widgetGroups) {
        const group = validateGroup(rawGroup, errors);
        if (!group) continue;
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
        const label = `configuration/domains/${fileName}`;
        const parsed = parseJson(
            fs.readFileSync(path.join(directory, fileName), "utf8"),
            label,
        );
        errors.push(...parsed.errors);
        if (parsed.value === undefined) continue;
        const recordErrors = validateDomainGroupRecord(parsed.value, fileName);
        errors.push(...recordErrors.map((error) => `${label}: ${error}`));
        if (recordErrors.length > 0) continue;
        records.set(parsed.value.domainId, parsed.value);
        groupsByDomain.set(
            parsed.value.domainId,
            new Map(parsed.value.widgetGroups.map((group) => [group.id, group])),
        );
    }
    return { groupsByDomain, records, errors };
}

export function loadDomainGroupRegistry(
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
) {
    const { groupsByDomain, errors } = readDomainGroupRegistry(workspaceRoot);
    if (errors.length > 0) {
        throw new Error(`Domain group registry is invalid:\n- ${errors.join("\n- ")}`);
    }
    return groupsByDomain;
}
