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
                    // project:<id> and domain:<id> tags classify ownership and are
                    // validated by tools/projects/check-projects.mjs. They are
                    // intentionally not dependency constraints, so declared public
                    // libraries remain importable across domains while widget
                    // remotes still cannot import another remote or the host.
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
        files: [
            "apps/**/*.ts",
            "libs/**/*.ts",
            "tools/**/*.{ts,mjs}",
            "tests/**/*.ts",
            "reference-components/**/*.ts",
        ],
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    paths: [
                        {
                            name: "luxon",
                            message:
                                "Use DateService from @date-service/date-service for all date and time operations.",
                        },
                    ],
                },
            ],
            "no-restricted-syntax": [
                "error",
                {
                    selector: "NewExpression[callee.name='Date']",
                    message:
                        "Use DateService from @date-service/date-service instead of new Date().",
                },
                {
                    selector: "MemberExpression[object.name='Date']",
                    message:
                        "Use DateService from @date-service/date-service instead of Date.* APIs.",
                },
                {
                    selector:
                        "NewExpression[callee.object.name='Intl'][callee.property.name='DateTimeFormat']",
                    message:
                        "Use DateService from @date-service/date-service instead of Intl.DateTimeFormat.",
                },
                {
                    selector:
                        "CallExpression[callee.object.name='Intl'][callee.property.name='DateTimeFormat']",
                    message:
                        "Use DateService from @date-service/date-service instead of Intl.DateTimeFormat.",
                },
                {
                    selector:
                        "CallExpression[callee.property.name=/^(toISOString|toLocaleDateString|toLocaleTimeString)$/]:not([callee.object.name='DateService'])",
                    message:
                        "Use DateService from @date-service/date-service for date conversion and formatting.",
                },
            ],
        },
    },
    {
        files: ["libs/date-service/**/*.ts"],
        rules: {
            "no-restricted-imports": "off",
            "no-restricted-syntax": "off",
        },
    },
    {
        files: ["tests/**/*.ts"],
        rules: {
            "@nx/enforce-module-boundaries": "off",
        },
    },
    {
        files: ["**/module-federation.config.ts", "**/rspack.config.ts"],
        rules: {
            "@nx/enforce-module-boundaries": "off",
        },
    },
];
