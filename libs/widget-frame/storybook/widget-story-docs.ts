import type { WidgetMetadata } from "@shared-state/shared-state";

export interface DesignSystemComponentDoc {
    readonly packageName: string;
    readonly className: string;
    readonly selector: string;
}

export interface CustomComponentDoc {
    readonly name: string;
    readonly path: string;
    readonly purpose: string;
}

export interface StoryGuideEntry {
    readonly name: string;
    readonly description: string;
}

export interface WidgetStoryDocsContent {
    readonly metadata: WidgetMetadata;
    readonly features: readonly string[];
    readonly designSystemComponents: readonly DesignSystemComponentDoc[];
    readonly customComponents: readonly CustomComponentDoc[];
    readonly hostContract: readonly string[];
    readonly storyGuide: readonly StoryGuideEntry[];
}

export function buildWhatItIsSection(metadata: WidgetMetadata): string {
    // Storybook renders the story title as the docs page heading, so the
    // description markdown starts at the What it is section.
    return [
        "## What it is",
        "",
        metadata.description,
        "",
        `Widget type \`${metadata.type}\`, category ${metadata.category}, tags ${metadata.tags.map((tag) => `\`${tag}\``).join(", ")}.`,
    ].join("\n");
}

export function buildComponentTable(
    rows: readonly DesignSystemComponentDoc[],
): string {
    const header = "| Package | Class | Selector |\n| --- | --- | --- |";
    const body = rows
        .map(
            (row) =>
                `| \`${row.packageName}\` | \`${row.className}\` | \`${row.selector}\` |`,
        )
        .join("\n");
    return `${header}\n${body}`;
}

export function buildCustomTable(rows: readonly CustomComponentDoc[]): string {
    const header = "| Component | Path | Purpose |\n| --- | --- | --- |";
    const body = rows
        .map((row) => `| ${row.name} | \`${row.path}\` | ${row.purpose} |`)
        .join("\n");
    return `${header}\n${body}`;
}

export function buildStoryGuideTable(rows: readonly StoryGuideEntry[]): string {
    const header = "| Story | Purpose |\n| --- | --- |";
    const body = rows
        .map((story) => `| \`${story.name}\` | ${story.description} |`)
        .join("\n");
    return `${header}\n${body}`;
}

export function buildWidgetStoryDocs(content: WidgetStoryDocsContent): string {
    return [
        buildWhatItIsSection(content.metadata),
        [
            "## Features",
            "",
            ...content.features.map((feature) => `- ${feature}`),
        ].join("\n"),
        [
            "## Design system components",
            "",
            buildComponentTable(content.designSystemComponents),
        ].join("\n"),
        [
            "## Custom components",
            "",
            buildCustomTable(content.customComponents),
        ].join("\n"),
        [
            "## Host contract",
            "",
            ...content.hostContract.map((item) => `- ${item}`),
        ].join("\n"),
        ["## Story guide", "", buildStoryGuideTable(content.storyGuide)].join(
            "\n",
        ),
    ].join("\n\n");
}
