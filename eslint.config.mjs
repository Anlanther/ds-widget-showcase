import nx from "@nx/eslint-plugin";

export default [
    ...nx.configs["flat/base"],
    ...nx.configs["flat/typescript"],
    ...nx.configs["flat/javascript"],
    {
        ignores: [
            "**/dist",
            "**/out-tsc",
            "**/node_modules",
            "**/.nx",
            "**/tmp",
        ],
    },
    {
        files: ["**/*.ts"],
        rules: {
            "@typescript-eslint/no-empty-function": [
                "error",
                { allow: ["private-constructors"] },
            ],
        },
    },
    {
        files: ["**/*.ts", "**/*.tsx", "**/*.js", "**/*.jsx"],
        rules: {
            "@nx/enforce-module-boundaries": [
                "error",
                {
                    enforceBuildableLibDependency: true,
                    allow: ["^.*/eslint(\\.base)?\\.config\\.[cm]?[jt]s$"],
                    depConstraints: [
                        {
                            sourceTag: "type:tokens",
                            onlyDependOnLibsWithTags: ["type:tokens"],
                        },
                        {
                            sourceTag: "type:icons",
                            onlyDependOnLibsWithTags: ["type:icons"],
                        },
                        {
                            sourceTag: "type:styles",
                            onlyDependOnLibsWithTags: ["type:styles"],
                        },
                        {
                            sourceTag: "type:ui",
                            onlyDependOnLibsWithTags: [
                                "type:ui",
                                "type:tokens",
                                "type:icons",
                                "type:styles",
                                "type:util",
                            ],
                        },
                        {
                            sourceTag: "type:widget-lib",
                            onlyDependOnLibsWithTags: [
                                "type:widget-lib",
                                "type:ui",
                                "type:tokens",
                                "type:icons",
                                "type:styles",
                                "type:util",
                            ],
                        },
                        {
                            sourceTag: "type:widget-remote",
                            onlyDependOnLibsWithTags: [
                                "type:widget-lib",
                                "type:ui",
                                "type:tokens",
                                "type:icons",
                                "type:styles",
                                "type:util",
                            ],
                        },
                        {
                            sourceTag: "type:app",
                            onlyDependOnLibsWithTags: [
                                "type:app",
                                "type:widget-lib",
                                "type:ui",
                                "type:tokens",
                                "type:icons",
                                "type:styles",
                                "type:util",
                            ],
                        },
                        {
                            sourceTag: "*",
                            onlyDependOnLibsWithTags: ["*"],
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["**/module-federation.config.ts", "**/rspack.config.ts"],
        rules: {
            "@nx/enforce-module-boundaries": "off",
        },
    },
];
