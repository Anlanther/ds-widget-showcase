import fs from "node:fs";
import { validatePointerFixture as validatePointerFixtureRules } from "./validation/pointer-fixture-rules.mjs";
import {
    findReleaseDescriptor,
    validateReleaseDescriptor as validateReleaseDescriptorRules,
    validateTestEvidence as validateTestEvidenceRules,
} from "./validation/descriptor-rules.mjs";
import { validateWidgetReleaseEntry } from "./validation/widget-entry-rules.mjs";

export { findReleaseDescriptor, validateWidgetReleaseEntry };

function withFileExists(options) {
    return { ...options, fileExists: options.fileExists ?? fs.existsSync };
}

export function validateTestEvidence(evidence, options = {}) {
    return validateTestEvidenceRules(evidence, withFileExists(options));
}

export function validateReleaseDescriptor(descriptor, options = {}) {
    return validateReleaseDescriptorRules(descriptor, withFileExists(options));
}

export function validatePointerFixture(fixture, options = {}) {
    return validatePointerFixtureRules(fixture, withFileExists(options));
}
