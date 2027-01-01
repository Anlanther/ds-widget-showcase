import SEND_MESSAGE_WIDGET_METADATA from "../../src/app/constants/send-message.metadata";

export const WHAT_IT_IS_SECTION = [
    `# ${SEND_MESSAGE_WIDGET_METADATA.name}`,
    "",
    "## What it is",
    "",
    SEND_MESSAGE_WIDGET_METADATA.description,
    "",
    `Widget type \`${SEND_MESSAGE_WIDGET_METADATA.type}\`, category ${SEND_MESSAGE_WIDGET_METADATA.category}, tags ${SEND_MESSAGE_WIDGET_METADATA.tags.map((tag) => `\`${tag}\``).join(", ")}.`,
].join("\n");
