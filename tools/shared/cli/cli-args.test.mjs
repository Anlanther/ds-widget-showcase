import assert from "node:assert/strict";
import test from "node:test";
import { parseCliArgs } from "./cli-args.mjs";

const deployDefinitions = [
    {
        key: "environment",
        flags: ["--environment"],
        type: "string",
        env: "WIDGET_DEPLOY_ENVIRONMENT",
        defaultValue: "mock",
    },
    {
        key: "selection.domain",
        flags: ["--domain", "--domains"],
        type: "string",
        env: "WIDGET_DEPLOY_DOMAIN",
        defaultValue: "",
        repeat: "append-comma",
    },
    {
        key: "version",
        flags: ["--version"],
        type: "string",
        env: "WIDGET_DEPLOY_VERSION",
        defaultValue: "",
    },
    {
        key: "plan",
        flags: ["--plan"],
        type: "string",
        defaultValue: null,
    },
    {
        key: "json",
        flags: ["--json"],
        type: "boolean",
        defaultValue: false,
    },
];

const planDefinitions = [
    {
        key: "base",
        flags: ["--base"],
        type: "string",
        defaultValue: "origin/main",
        missingValue: "allow",
    },
    {
        key: "head",
        flags: ["--head"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
    {
        key: "changed",
        flags: ["--changed"],
        type: "list",
        defaultValue: null,
        missingValue: "allow",
    },
    {
        key: "full",
        flags: ["--full"],
        type: "boolean",
        defaultValue: false,
    },
];

test("applies defaults and string environment fallbacks", () => {
    assert.deepEqual(parseCliArgs([], deployDefinitions, { env: {} }), {
        environment: "mock",
        selection: { domain: "" },
        version: "",
        plan: null,
        json: false,
    });
    assert.deepEqual(
        parseCliArgs([], deployDefinitions, {
            env: {
                WIDGET_DEPLOY_ENVIRONMENT: "preview",
                WIDGET_DEPLOY_DOMAIN: "core",
                WIDGET_DEPLOY_VERSION: 7,
            },
        }),
        {
            environment: "preview",
            selection: { domain: "core" },
            version: "",
            plan: null,
            json: false,
        },
    );
});

test("supports aliases, inline values and repeated selection tokens", () => {
    assert.deepEqual(
        parseCliArgs(
            [
                "--environment=preview",
                "--domains=core",
                "--domain",
                "investment-research",
                "--plan",
                "plan.json",
                "--json",
            ],
            deployDefinitions,
            { env: { WIDGET_DEPLOY_DOMAIN: "ignored" } },
        ),
        {
            environment: "preview",
            selection: { domain: "core,investment-research" },
            version: "",
            plan: "plan.json",
            json: true,
        },
    );
});

test("rejects unknown arguments and missing alias values with stable messages", () => {
    assert.throws(
        () => parseCliArgs(["positional"], deployDefinitions),
        /Unknown argument "positional"\./,
    );
    assert.throws(
        () => parseCliArgs(["--bogus"], deployDefinitions),
        /Unknown argument "--bogus"\./,
    );
    assert.throws(
        () => parseCliArgs(["--bogus=1"], deployDefinitions),
        /Unknown argument "--bogus=1"\./,
    );
    assert.throws(
        () => parseCliArgs(["--domain"], deployDefinitions),
        /Missing value for --domain\./,
    );
});

test("rejects inline values when the caller disables them", () => {
    assert.throws(
        () =>
            parseCliArgs(["--base=origin/main"], planDefinitions, {
                allowInlineValues: false,
            }),
        /Unknown argument "--base=origin\/main"\./,
    );
});

test("splits list values, replaces repeated lists and allows missing values", () => {
    assert.deepEqual(
        parseCliArgs(
            [
                "--changed",
                "docs/testing.md, apps/widgets/core/data-display/grid.ts ,,",
                "--full",
            ],
            planDefinitions,
        ),
        {
            base: "origin/main",
            head: null,
            changed: [
                "docs/testing.md",
                "apps/widgets/core/data-display/grid.ts",
            ],
            full: true,
        },
    );
    assert.deepEqual(
        parseCliArgs(
            ["--changed", "first", "--changed", "second"],
            planDefinitions,
        ).changed,
        ["second"],
    );
    assert.equal(parseCliArgs(["--base"], planDefinitions).base, undefined);
    assert.throws(
        () => parseCliArgs(["--changed"], planDefinitions),
        TypeError,
    );
});

test("appends repeated raw tokens when repeat is append", () => {
    const definitions = [
        {
            key: "evidence",
            flags: ["--evidence"],
            type: "list",
            defaultValue: [],
            missingValue: "allow",
            repeat: "append",
        },
    ];
    assert.deepEqual(parseCliArgs([], definitions), { evidence: [] });
    assert.deepEqual(
        parseCliArgs(
            [
                "--evidence",
                "suite|node --test a,b",
                "--evidence",
                "second|command",
            ],
            definitions,
        ),
        {
            evidence: ["suite|node --test a,b", "second|command"],
        },
    );
    assert.deepEqual(parseCliArgs(["--evidence"], definitions), {
        evidence: [undefined],
    });
});

test("rejects duplicate flags and unknown option types", () => {
    assert.throws(
        () =>
            parseCliArgs(
                [],
                [
                    {
                        key: "first",
                        flags: ["--shared"],
                        type: "string",
                        defaultValue: "",
                    },
                    {
                        key: "second",
                        flags: ["--shared"],
                        type: "string",
                        defaultValue: "",
                    },
                ],
            ),
        /Duplicate CLI flag "--shared"\./,
    );
    assert.throws(
        () =>
            parseCliArgs(
                [],
                [{ key: "value", flags: ["--value"], type: "number" }],
            ),
        /Unknown CLI option type "number" for "value"\./,
    );
});
