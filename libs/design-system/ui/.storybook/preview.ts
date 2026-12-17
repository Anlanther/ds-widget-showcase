import { applicationConfig, type Preview } from "@storybook/angular";
import { provideDesignSystem } from "@design-system/ui";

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
