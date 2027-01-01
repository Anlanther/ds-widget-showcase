import SHOWCASE_CONSOLE_WIDGET_METADATA from "../../src/app/constants/showcase-console.metadata";

export const WHAT_IT_IS_SECTION = [
    `# ${SHOWCASE_CONSOLE_WIDGET_METADATA.name}`,
    "",
    "## What it is",
    "",
    SHOWCASE_CONSOLE_WIDGET_METADATA.description,
    "",
    `Widget type \`${SHOWCASE_CONSOLE_WIDGET_METADATA.type}\`, category ${SHOWCASE_CONSOLE_WIDGET_METADATA.category}, tags ${SHOWCASE_CONSOLE_WIDGET_METADATA.tags.map((tag) => `\`${tag}\``).join(", ")}.`,
].join("\n");
