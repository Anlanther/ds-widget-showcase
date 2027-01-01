import { buildWidgetStoryDocs } from "@workspace/storybook";
import MESSAGE_LOGGER_WIDGET_METADATA from "../../src/app/constants/message-logger.metadata";
import { CUSTOM_COMPONENTS } from "./custom-components.docs";
import { DESIGN_SYSTEM_COMPONENTS } from "./design-system-components.docs";
import { FEATURES } from "./features.docs";
import { HOST_CONTRACT } from "./host-contract.docs";
import { STORY_GUIDE } from "./story-guide.docs";

export * from "./custom-components.docs";
export * from "./design-system-components.docs";
export * from "./features.docs";
export * from "./host-contract.docs";
export * from "./story-guide.docs";
export type {
    CustomComponentDoc,
    DesignSystemComponentDoc,
    StoryGuideEntry,
} from "@workspace/storybook";

export const MESSAGE_LOGGER_STORY_DOCS = buildWidgetStoryDocs({
    metadata: MESSAGE_LOGGER_WIDGET_METADATA,
    features: FEATURES,
    designSystemComponents: DESIGN_SYSTEM_COMPONENTS,
    customComponents: CUSTOM_COMPONENTS,
    hostContract: HOST_CONTRACT,
    storyGuide: STORY_GUIDE,
});

export default MESSAGE_LOGGER_STORY_DOCS;
