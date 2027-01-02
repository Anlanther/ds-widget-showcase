import { applicationConfig, type Preview } from "@storybook/angular-vite";
import { provideDesignSystem } from "../src/index";
import {
    designSystemGlobalTypes,
    designSystemGlobalsDecorator,
    designSystemInitialGlobals,
    designSystemModuleMetadata,
} from "./design-system-globals";

const preview: Preview = {
    tags: ["autodocs"],
    globalTypes: designSystemGlobalTypes,
    initialGlobals: designSystemInitialGlobals,
    decorators: [
        applicationConfig({
            providers: [provideDesignSystem({ density: "md" })],
        }),
        designSystemModuleMetadata,
        designSystemGlobalsDecorator,
    ],
    parameters: {
        options: {
            storySort: {
                order: [
                    "Introduction",
                    "Components Overview",
                    "Data Overview",
                    "Disclosure Overview",
                    "Forms Overview",
                    "Layout Overview",
                    "Overlays Overview",
                    "Pickers Overview",
                    "Tree Overview",
                    "Widget Frame Overview",
                    "Widget Kit Overview",
                    "Widgets Overview",
                    "Components",
                    "Data",
                    "Disclosure",
                    "Forms",
                    "Layout",
                    "Overlays",
                    "Pickers",
                    "Tree",
                    "Widget Frame",
                    "Widget Kit",
                    "Widgets",
                ],
            },
        },
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i,
            },
        },
        viewport: {
            options: {
                mobileSmall: {
                    name: "Mobile small",
                    styles: { width: "320px", height: "568px" },
                },
                mobilePortrait: {
                    name: "Mobile portrait",
                    styles: { width: "390px", height: "844px" },
                },
                mobileLandscape: {
                    name: "Mobile landscape",
                    styles: { width: "844px", height: "390px" },
                },
                tabletPortrait: {
                    name: "Tablet portrait",
                    styles: { width: "768px", height: "1024px" },
                },
            },
        },
    },
};

export default preview;
