import CORE_GRID_WIDGET_METADATA from "../../src/app/constants/core-grid.metadata";

export const WHAT_IT_IS_SECTION = [
    `# ${CORE_GRID_WIDGET_METADATA.name}`,
    "",
    "## What it is",
    "",
    CORE_GRID_WIDGET_METADATA.description,
    "",
    `Widget type \`${CORE_GRID_WIDGET_METADATA.type}\`, category ${CORE_GRID_WIDGET_METADATA.category}, tags ${CORE_GRID_WIDGET_METADATA.tags.map((tag) => `\`${tag}\``).join(", ")}.`,
].join("\n");
