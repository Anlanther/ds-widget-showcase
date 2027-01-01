import type {
    CustomComponentDoc,
    DesignSystemComponentDoc,
} from "@workspace/storybook";

export const DESIGN_SYSTEM_COMPONENTS: readonly DesignSystemComponentDoc[] = [
    {
        packageName: "@design-system/ui",
        className: "DsBadge",
        selector: "ds-badge",
    },
    {
        packageName: "@design-system/ui",
        className: "DsButton",
        selector: "ds-button",
    },
    {
        packageName: "@design-system/ui",
        className: "DsEmptyState",
        selector: "ds-empty-state",
    },
];


export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "CoreDocViewer",
        path: "apps/widgets/core/data-display/core-doc-viewer/src/app/core-doc-viewer.ts",
        purpose: "Widget shell parsing dialog context, sanitizing frame URLs, and rendering the toolbar, iframe, and empty states.",
    },
    {
        name: "parseCoreDocViewerSource",
        path: "apps/widgets/core/data-display/core-doc-viewer/src/app/models/core-doc-viewer.model.ts",
        purpose: "Pure helper validating source URLs, resolving titles, and inferring PDF or website kind.",
    },
    {
        name: "WidgetContent",
        path: "libs/widget-frame/src/lib/widget-frame/widget-content.ts",
        purpose: "Host frame content container that supplies the widget body layout.",
    },
];
