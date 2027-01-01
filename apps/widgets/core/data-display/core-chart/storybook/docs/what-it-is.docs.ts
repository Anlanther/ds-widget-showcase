import CORE_CHART_WIDGET_METADATA from "../../src/app/constants/core-chart.metadata";

export const WHAT_IT_IS_SECTION = [
    `# ${CORE_CHART_WIDGET_METADATA.name}`,
    "",
    "## What it is",
    "",
    CORE_CHART_WIDGET_METADATA.description,
    "",
    `Widget type \`${CORE_CHART_WIDGET_METADATA.type}\`, category ${CORE_CHART_WIDGET_METADATA.category}, tags ${CORE_CHART_WIDGET_METADATA.tags.map((tag) => `\`${tag}\``).join(", ")}.`,
].join("\n");
