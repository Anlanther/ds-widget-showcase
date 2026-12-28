import { applicationConfig, type Preview } from "@storybook/angular-vite";
import { provideDesignSystem } from "../src/index";

const preview: Preview = {
    tags: ["autodocs"],
    decorators: [
        applicationConfig({
            providers: [provideDesignSystem({ density: "md" })],
        }),
    ],
    parameters: {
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
