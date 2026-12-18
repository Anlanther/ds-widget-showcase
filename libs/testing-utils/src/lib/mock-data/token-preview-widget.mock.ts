export const TOKEN_PREVIEW_WIDGET_MOCK_STATES: Readonly<
    Record<string, unknown>
> = {
    default: {
        swatches: [
            {
                key: "primary",
                label: "Primary",
                cssVar: "var(--ds-color-primary)",
            },
            {
                key: "accent",
                label: "Accent",
                cssVar: "var(--ds-color-accent)",
            },
            {
                key: "success",
                label: "Success",
                cssVar: "var(--ds-color-success)",
            },
            {
                key: "warning",
                label: "Warning",
                cssVar: "var(--ds-color-warning)",
            },
            {
                key: "danger",
                label: "Danger",
                cssVar: "var(--ds-color-danger)",
            },
            {
                key: "info",
                label: "Info",
                cssVar: "var(--ds-color-info)",
            },
            {
                key: "surface",
                label: "Surface",
                cssVar: "var(--ds-color-surface)",
            },
            {
                key: "surfaceSunken",
                label: "Sunken",
                cssVar: "var(--ds-color-surface-sunken)",
            },
            {
                key: "border",
                label: "Border",
                cssVar: "var(--ds-color-border)",
            },
            {
                key: "text",
                label: "Text",
                cssVar: "var(--ds-color-text)",
            },
        ],
        radiusKeys: ["xs", "sm", "md", "lg", "xl", "full"],
        shadowKeys: ["xs", "sm", "md", "lg"],
    },
};
