import RECEIVE_MESSAGE_WIDGET_METADATA from "../../src/app/constants/receive-message.metadata";

export const WHAT_IT_IS_SECTION = [
    `# ${RECEIVE_MESSAGE_WIDGET_METADATA.name}`,
    "",
    "## What it is",
    "",
    RECEIVE_MESSAGE_WIDGET_METADATA.description,
    "",
    `Widget type \`${RECEIVE_MESSAGE_WIDGET_METADATA.type}\`, category ${RECEIVE_MESSAGE_WIDGET_METADATA.category}, tags ${RECEIVE_MESSAGE_WIDGET_METADATA.tags.map((tag) => `\`${tag}\``).join(", ")}.`,
].join("\n");
