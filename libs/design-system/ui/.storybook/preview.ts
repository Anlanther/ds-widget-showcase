import { applicationConfig, type Preview } from "@storybook/angular-vite";
import { provideDesignSystem } from "../src/index";

const preview: Preview = {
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
    },
};

export default preview;
