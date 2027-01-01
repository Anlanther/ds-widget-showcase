import MESSAGE_LOGGER_WIDGET_METADATA from "../../src/app/constants/message-logger.metadata";

export const WHAT_IT_IS_SECTION = [
    `# ${MESSAGE_LOGGER_WIDGET_METADATA.name}`,
    "",
    "## What it is",
    "",
    MESSAGE_LOGGER_WIDGET_METADATA.description,
    "",
    `Widget type \`${MESSAGE_LOGGER_WIDGET_METADATA.type}\`, category ${MESSAGE_LOGGER_WIDGET_METADATA.category}, tags ${MESSAGE_LOGGER_WIDGET_METADATA.tags.map((tag) => `\`${tag}\``).join(", ")}.`,
].join("\n");
