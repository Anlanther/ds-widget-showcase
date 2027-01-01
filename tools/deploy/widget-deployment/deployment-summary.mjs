import { escapeMarkdownCell } from "../../shared/text/text.mjs";

export function formatDeployedProjectSummary(result) {
    const { manifest } = result;
    const lines = [
        `### Widgets deployed to ${manifest.environment}: ${manifest.projectId}`,
        "",
        `- Environment: \`${manifest.environment}\` (publisher: \`${manifest.publisher}\`)`,
        `- Release: \`${manifest.releaseId}\``,
        `- Version: \`${manifest.version}\``,
        `- Build commit: \`${manifest.buildCommit}\``,
        `- Reason: ${manifest.reason || "(none)"}`,
        `- Mock origin: \`${manifest.destination.origin}\``,
        `- Local output: \`${manifest.destination.outputDirectory}/\``,
        `- Mock manifest: \`${manifest.destination.outputDirectory}/mock-deployment-manifest.json\``,
        `- Proposed release descriptor: \`${manifest.destination.proposedReleaseDescriptor}\``,
        `- Required integration suites: ${manifest.requiredIntegrationSuites.join(", ") || "(none)"}`,
        "",
        "| Widget | Nx project | Container | Version | Digest | Planned mock remote entry |",
        "| --- | --- | --- | --- | --- | --- |",
    ];
    for (const widget of manifest.widgets) {
        lines.push(
            `| ${escapeMarkdownCell(widget.widgetType)} | ${escapeMarkdownCell(widget.nxProjectName)} | ${escapeMarkdownCell(widget.container)} | ${escapeMarkdownCell(widget.version)} | ${escapeMarkdownCell(widget.digest)} | ${escapeMarkdownCell(widget.plannedRemoteEntry)} |`,
        );
    }
    return `${lines.join("\n")}\n`;
}
