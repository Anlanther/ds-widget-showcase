import fs from "node:fs";
import { validatePointerFixture as validatePointerFixtureRules } from "./validation/pointer-fixture-rules.mjs";
import {
    findReleaseDescriptor,
    validateReleaseCompatibility as validateReleaseCompatibilityRules,
    validateReleaseDescriptor as validateReleaseDescriptorRules,
    validateTestEvidence as validateTestEvidenceRules,
} from "./validation/release-descriptor-rules.mjs";
import { validateWidgetReleaseEntry } from "./validation/widget-release-rules.mjs";

export { findReleaseDescriptor, validateWidgetReleaseEntry };

function withFileExists(options) {
    return { ...options, fileExists: options.fileExists ?? fs.existsSync };
}

export function validateTestEvidence(evidence, options) {
    return validateTestEvidenceRules(evidence, withFileExists(options));
}

export function validateReleaseDescriptor(descriptor, options = {}) {
    return validateReleaseDescriptorRules(descriptor, withFileExists(options));
}

export function validateReleaseCompatibility(descriptor, options = {}) {
    return validateReleaseCompatibilityRules(
        descriptor,
        withFileExists(options),
    );
}

export function validatePointerFixture(fixture, options = {}) {
    return validatePointerFixtureRules(fixture, withFileExists(options));
}
