import { isSelectionUnconstrained as isSelectorUnconstrained } from "../../shared/selection/selection-tokens.mjs";
import { escapeMarkdownCell } from "../../shared/text/text.mjs";

export function deploymentPlanOutputs(plan) {
    const matrix = {
        include: plan.projects.map((project) => ({
            projectId: project.projectId,
            domainId: project.domainId,
            releaseId: project.releaseId,
            nxProjects: project.widgets
                .map((widget) => widget.nxProjectName)
                .join(","),
        })),
    };
    return {
        selected: String(plan.projects.length > 0),
        project_count: String(plan.projects.length),
        widget_count: String(
            plan.projects.reduce(
                (total, project) => total + project.widgets.length,
                0,
            ),
        ),
        environment: plan.environment,
        version: plan.version,
        matrix: JSON.stringify(matrix),
    };
}

function formatList(values, fallback = "(none)") {
    return values && values.length > 0 ? values.join(", ") : fallback;
}

export function formatDeploymentPlanSummary(plan) {
    const appSelection =
        plan.selection.app && isSelectorUnconstrained(plan.selection.app)
            ? "all (unconstrained)"
            : formatList(plan.selected.apps);
    const lines = [
        "## Widget deployment plan",
        "",
        `- Environment: \`${plan.environment}\` (publisher: \`${plan.publisher ?? "unconfigured"}\`)`,
        `- Version: \`${plan.version}\``,
        `- Reason: ${plan.reason || "(none)"}`,
        `- Build commit: \`${plan.buildCommit}\``,
        `- Selected domains: ${formatList(plan.selected.domains)}`,
        `- Selected projects: ${formatList(plan.selected.projects)}`,
        `- Selected apps: ${appSelection}`,
        `- Selected widget groups: ${formatList(plan.selected.widgetGroups)}`,
        `- Selected widgets: ${formatList(plan.selected.widgets)}`,
        `- Selected Nx projects: ${formatList(plan.selected.nxProjects)}`,
        `- Selected versions: ${formatList(plan.selected.versions)}`,
        "",
        "### Projects",
        "",
        "| Project | Domain | Release | Required integration suites | Planned destination |",
        "| --- | --- | --- | --- | --- |",
    ];
    for (const project of plan.projects) {
        const destination = project.destination;
        lines.push(
            `| ${escapeMarkdownCell(project.projectId)} | ${escapeMarkdownCell(project.domainId)} | ${escapeMarkdownCell(project.releaseId)} | ${escapeMarkdownCell(formatList(project.requiredIntegrationSuites))} | ${escapeMarkdownCell(`${destination.origin}${destination.assetPathPrefix} -> ${destination.outputDirectory}/`)} |`,
        );
    }
    lines.push(
        "",
        "### Widgets",
        "",
        "| Project | Widget | Nx project | Version | Proposed release | Planned remote entry |",
        "| --- | --- | --- | --- | --- | --- |",
    );
    for (const project of plan.projects) {
        for (const widget of project.widgets) {
            lines.push(
                `| ${escapeMarkdownCell(project.projectId)} | ${escapeMarkdownCell(widget.widgetType)} | ${escapeMarkdownCell(widget.nxProjectName)} | ${escapeMarkdownCell(widget.version)} | ${escapeMarkdownCell(widget.proposedReleaseId)} | ${escapeMarkdownCell(widget.plannedRemoteEntry)} |`,
            );
        }
    }
    return `${lines.join("\n")}\n`;
}
