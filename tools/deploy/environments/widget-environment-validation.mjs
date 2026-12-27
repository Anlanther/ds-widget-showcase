import { compareText } from "../../shared/text/text.mjs";
import {
    MOCK_ENVIRONMENT,
    WIDGET_DEPLOY_ENVIRONMENTS,
} from "./widget-environment-profiles.mjs";

export function productionLaunchGateRequirements(launchGates) {
    const productionOnboarding = launchGates?.productionOnboarding ?? {};
    const requiredGates = Array.isArray(productionOnboarding.requiredGates)
        ? productionOnboarding.requiredGates.filter(
              (gateId) => typeof gateId === "string" && gateId.length > 0,
          )
        : [];
    const approvedProjects = Array.isArray(
        productionOnboarding.approvedProjects,
    )
        ? productionOnboarding.approvedProjects.filter(
              (projectId) =>
                  typeof projectId === "string" && projectId.length > 0,
          )
        : [];
    const passedGates = new Set(
        (Array.isArray(launchGates?.pilotEvidence)
            ? launchGates.pilotEvidence
            : []
        )
            .filter(
                (evidence) =>
                    evidence &&
                    evidence.status === "passed" &&
                    typeof evidence.gate === "string",
            )
            .map((evidence) => evidence.gate),
    );
    return {
        requiredGates,
        approvedProjects,
        passedGates: [...passedGates].sort(compareText),
    };
}

export function validateWidgetProjectsForEnvironment({
    environment,
    projects,
    registry,
    launchGates,
}) {
    if (!WIDGET_DEPLOY_ENVIRONMENTS.includes(environment)) {
        return [
            `Unknown widget deployment environment "${environment}". Expected one of: ${WIDGET_DEPLOY_ENVIRONMENTS.join(", ")}.`,
        ];
    }
    const projectIds = [
        ...new Set(
            projects.map((project) =>
                typeof project === "string" ? project : project.projectId,
            ),
        ),
    ].sort(compareText);
    if (environment === MOCK_ENVIRONMENT) {
        return [];
    }
    const errors = [];
    for (const projectId of projectIds) {
        const record = registry?.get?.(projectId);
        if (!record) {
            errors.push(
                `Project "${projectId}" is not registered in configuration/projects.`,
            );
            continue;
        }
        const supported = Array.isArray(record.supportedEnvironments)
            ? record.supportedEnvironments
            : [];
        if (!supported.includes(environment)) {
            errors.push(
                `Project "${projectId}" does not support environment "${environment}" (supportedEnvironments: ${supported.join(", ") || "none"}).`,
            );
        }
        if (environment === "production") {
            const approvers = record.releaseApprovers?.production;
            if (!Array.isArray(approvers) || approvers.length === 0) {
                errors.push(
                    `Project "${projectId}" requires releaseApprovers.production entries in configuration/projects/${projectId}.json before production deployment.`,
                );
            }
        }
    }
    if (environment === "production") {
        if (!launchGates || typeof launchGates !== "object") {
            errors.push(
                "configuration/launch-gates.json is required for production deployment checks.",
            );
            return errors;
        }
        const { requiredGates, approvedProjects, passedGates } =
            productionLaunchGateRequirements(launchGates);
        if (requiredGates.length === 0) {
            errors.push(
                "configuration/launch-gates.json productionOnboarding.requiredGates must list required launch gates.",
            );
        }
        const approvedSet = new Set(approvedProjects);
        const passedSet = new Set(passedGates);
        for (const projectId of projectIds) {
            if (!approvedSet.has(projectId)) {
                errors.push(
                    `Project "${projectId}" is not listed in configuration/launch-gates.json productionOnboarding.approvedProjects.`,
                );
            }
        }
        for (const gateId of requiredGates) {
            if (!passedSet.has(gateId)) {
                errors.push(
                    `Required launch gate "${gateId}" has no passed pilotEvidence entry in configuration/launch-gates.json.`,
                );
            }
        }
    }
    return errors;
}
