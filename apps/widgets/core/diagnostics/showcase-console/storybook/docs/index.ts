import { CUSTOM_COMPONENTS_SECTION } from "./custom-components.docs";
import { DESIGN_SYSTEM_COMPONENTS_SECTION } from "./design-system-components.docs";
import { FEATURES_SECTION } from "./features.docs";
import { HOST_CONTRACT_SECTION } from "./host-contract.docs";
import { STORY_GUIDE_SECTION } from "./story-guide.docs";
import { WHAT_IT_IS_SECTION } from "./what-it-is.docs";

export * from "./custom-components.docs";
export * from "./design-system-components.docs";
export * from "./features.docs";
export * from "./host-contract.docs";
export * from "./story-guide.docs";
export * from "./types";
export * from "./what-it-is.docs";

export const SHOWCASE_CONSOLE_STORY_DOCS = [
    WHAT_IT_IS_SECTION,
    FEATURES_SECTION,
    DESIGN_SYSTEM_COMPONENTS_SECTION,
    CUSTOM_COMPONENTS_SECTION,
    HOST_CONTRACT_SECTION,
    STORY_GUIDE_SECTION,
].join("\n\n");

export default SHOWCASE_CONSOLE_STORY_DOCS;
