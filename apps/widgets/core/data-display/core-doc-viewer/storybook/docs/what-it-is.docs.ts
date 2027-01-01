import CORE_DOC_VIEWER_WIDGET_METADATA from "../../src/app/constants/core-doc-viewer.metadata";

export const WHAT_IT_IS_SECTION = [
    `# ${CORE_DOC_VIEWER_WIDGET_METADATA.name}`,
    "",
    "## What it is",
    "",
    CORE_DOC_VIEWER_WIDGET_METADATA.description,
    "",
    `Widget type \`${CORE_DOC_VIEWER_WIDGET_METADATA.type}\`, category ${CORE_DOC_VIEWER_WIDGET_METADATA.category}, tags ${CORE_DOC_VIEWER_WIDGET_METADATA.tags.map((tag) => `\`${tag}\``).join(", ")}.`,
].join("\n");
