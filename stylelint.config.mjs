export default {
    customSyntax: "postcss-scss",
    ignoreFiles: [
        "**/dist/**",
        "**/node_modules/**",
        "**/.nx/**",
        "**/tmp/**",
        "libs/design-system/tokens/tokens.css",
    ],
    rules: {
        "at-rule-disallowed-list": ["import", "extend"],
        "color-no-hex": true,
        "declaration-block-no-duplicate-properties": true,
        "declaration-no-important": true,
        "declaration-property-value-allowed-list": {
            "border-radius": ["/var\\(--ds-radius-/", "inherit"],
            "font-family": ["/var\\(--ds-font-family/", "inherit"],
            "letter-spacing": ["/var\\(--ds-letter-spacing-/", "normal"],
        },
        "function-disallowed-list": ["rgb", "rgba", "hsl", "hsla"],
        "no-duplicate-selectors": true,
        "selector-disallowed-list": ["/::ng-deep/", "/\\/deep\\//"],
    },
};
