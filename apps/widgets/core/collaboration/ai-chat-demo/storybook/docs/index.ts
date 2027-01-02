import { buildWidgetStoryDocs } from "@workspace/storybook";
import AI_CHAT_DEMO_WIDGET_METADATA from "../../src/app/constants/ai-chat-demo.metadata";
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

export const AI_CHAT_DEMO_STORY_DOCS = buildWidgetStoryDocs({
    metadata: AI_CHAT_DEMO_WIDGET_METADATA,
    features: FEATURES,
    designSystemComponents: DESIGN_SYSTEM_COMPONENTS,
    customComponents: CUSTOM_COMPONENTS,
    hostContract: HOST_CONTRACT,
    storyGuide: STORY_GUIDE,
});

export default AI_CHAT_DEMO_STORY_DOCS;
