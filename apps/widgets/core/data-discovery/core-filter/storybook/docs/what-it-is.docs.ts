import CORE_FILTER_METADATA from "../../src/app/constants/core-filter.metadata";

export const WHAT_IT_IS_SECTION = [
    `# ${CORE_FILTER_METADATA.name}`,
    "",
    "## What it is",
    "",
    CORE_FILTER_METADATA.description,
    "",
    `Widget type \`${CORE_FILTER_METADATA.type}\`, category ${CORE_FILTER_METADATA.category}, tags ${CORE_FILTER_METADATA.tags.map((tag) => `\`${tag}\``).join(", ")}.`,
].join("\n");
