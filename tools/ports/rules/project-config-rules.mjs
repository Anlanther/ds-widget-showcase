import { portFromUrl } from "./port-registry-rules.mjs";

export function validateShowcaseProject(showcaseProject, ports) {
    const issues = [];
    const staticPort = showcaseProject.targets?.["serve-static"]?.options?.port;
    if (staticPort !== ports.showcase) {
        issues.push(
            `apps/showcase/project.json serve-static port ${staticPort} must match the showcase port ${ports.showcase}.`,
        );
    }
    const localEnv = showcaseProject.targets?.local?.options?.env ?? {};
    const localWidgetHostPort = portFromUrl(
        localEnv["SHOWCASE_LOCAL_WIDGET_SERVER"],
    );
    if (localWidgetHostPort !== ports.localWidgetHost) {
        issues.push(
            `apps/showcase/project.json SHOWCASE_LOCAL_WIDGET_SERVER port ${localWidgetHostPort} must match the local widget host port ${ports.localWidgetHost}.`,
        );
    }
    const localBackendPort = portFromUrl(localEnv["SHOWCASE_LOCAL_BACKEND"]);
    if (localBackendPort !== ports.localBackend) {
        issues.push(
            `apps/showcase/project.json SHOWCASE_LOCAL_BACKEND port ${localBackendPort} must match the local backend port ${ports.localBackend}.`,
        );
    }
    return issues;
}

export function validateDesignSystemProject(designSystemProject, ports) {
    const issues = [];
    const storybookPort = designSystemProject.targets?.storybook?.options?.port;
    if (storybookPort !== ports.storybook) {
        issues.push(
            `libs/design-system/ui/project.json storybook port ${storybookPort} must match the storybook port ${ports.storybook}.`,
        );
    }
    return issues;
}
