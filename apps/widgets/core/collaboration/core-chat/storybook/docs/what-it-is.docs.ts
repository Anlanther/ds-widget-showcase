import CORE_CHAT_WIDGET_METADATA from "../../src/app/constants/core-chat.metadata";

export const WHAT_IT_IS_SECTION = [
    `# ${CORE_CHAT_WIDGET_METADATA.name}`,
    "",
    "## What it is",
    "",
    CORE_CHAT_WIDGET_METADATA.description,
    "",
    `Widget type \`${CORE_CHAT_WIDGET_METADATA.type}\`, category ${CORE_CHAT_WIDGET_METADATA.category}, tags ${CORE_CHAT_WIDGET_METADATA.tags.map((tag) => `\`${tag}\``).join(", ")}.`,
].join("\n");
