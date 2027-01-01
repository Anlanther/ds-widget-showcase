import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { buildCodeownersContent } from "../ownership/ownership.mjs";
import { hasProject, readProjectRegistry } from "./project-registry.mjs";
import { validateProjectRecord } from "./project-validation.mjs";

function baseRecord(projectId, domainId) {
    return {
        schemaVersion: 1,
        projectId,
        domainId,
        maintainers: ["team-core"],
        reviewers: ["team-core"],
        supportedEnvironments: ["preview"],
        releaseApprovers: { preview: ["team-core"] },
        e2eSuites: [],
        supportRunbook: "configuration/docs/domain-ownership.md",
    };
}

function withWorkspace(callback) {
    const root = mkdtempSync(path.join(os.tmpdir(), "project-registry-"));
    try {
        mkdirSync(path.join(root, "configuration/docs"), { recursive: true });
        writeFileSync(
            path.join(root, "configuration/docs/domain-ownership.md"),
            "# Docs\n",
        );
        mkdirSync(path.join(root, "configuration/projects"), {
            recursive: true,
        });
        mkdirSync(path.join(root, "libs/widget-kit/demo"), { recursive: true });
        writeFileSync(
            path.join(root, "libs/widget-kit/demo/project.json"),
            JSON.stringify({ name: "widget-kit-demo" }),
        );
        writeFileSync(
            path.join(root, "libs/widget-kit/demo/package.json"),
            JSON.stringify({ name: "@widget-kit/demo" }),
        );
        callback(root);
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
}

test("validates shared package maintainer records and supported consumers", () => {
    withWorkspace((root) => {
        const record = baseRecord("team-a", "core");
        record.sharedPackages = [
            {
                package: "@widget-kit/demo",
                path: "libs/widget-kit/demo",
                maintainers: ["team-a"],
                reviewers: ["team-a", "team-b"],
                supportedConsumers: ["team-a", "team-b"],
                compatibilityWindow: "Two minor releases",
                consumerValidation: ["npx nx run-many -t lint,build"],
                consumerSuites: [],
            },
        ];
        writeFileSync(
            path.join(root, "configuration/projects/team-a.json"),
            JSON.stringify(record, null, 4),
        );
        writeFileSync(
            path.join(root, "configuration/projects/team-b.json"),
            JSON.stringify(baseRecord("team-b", "core"), null, 4),
        );

        const { registry, errors } = readProjectRegistry(root);
        assert.deepEqual(errors, []);
        assert.equal(registry.size, 2);
    });
});

test("rejects unregistered consumers, duplicate packages and mismatched names", () => {
    withWorkspace((root) => {
        const first = baseRecord("team-a", "core");
        first.sharedPackages = [
            {
                package: "@widget-kit/demo",
                path: "libs/widget-kit/demo",
                maintainers: ["team-a"],
                reviewers: ["team-a"],
                supportedConsumers: ["missing-project"],
                compatibilityWindow: "Two minor releases",
                consumerValidation: ["npx nx run-many -t lint,build"],
                consumerSuites: [],
            },
        ];
        const second = baseRecord("team-b", "core");
        second.sharedPackages = [
            {
                package: "@widget-kit/other",
                path: "libs/widget-kit/demo",
                maintainers: ["team-b"],
                reviewers: ["team-b"],
                supportedConsumers: ["team-b"],
                compatibilityWindow: "Two minor releases",
                consumerValidation: ["npx nx run-many -t lint,build"],
                consumerSuites: [],
            },
        ];
        writeFileSync(
            path.join(root, "configuration/projects/team-a.json"),
            JSON.stringify(first, null, 4),
        );
        writeFileSync(
            path.join(root, "configuration/projects/team-b.json"),
            JSON.stringify(second, null, 4),
        );

        const { errors } = readProjectRegistry(root);
        assert.ok(
            errors.some((error) =>
                error.includes(
                    'unregistered supported consumer "missing-project"',
                ),
            ),
        );
        assert.ok(
            errors.some((error) =>
                error.includes(
                    'must match package.json name "@widget-kit/demo"',
                ),
            ),
        );
    });
});

test("rejects duplicate shared packages across records", () => {
    withWorkspace((root) => {
        mkdirSync(path.join(root, "libs/widget-kit/other"), {
            recursive: true,
        });
        writeFileSync(
            path.join(root, "libs/widget-kit/other/project.json"),
            JSON.stringify({ name: "widget-kit-other" }),
        );
        writeFileSync(
            path.join(root, "libs/widget-kit/other/package.json"),
            JSON.stringify({ name: "@widget-kit/demo" }),
        );
        const first = baseRecord("team-a", "core");
        first.sharedPackages = [
            {
                package: "@widget-kit/demo",
                path: "libs/widget-kit/demo",
                maintainers: ["team-a"],
                reviewers: ["team-a"],
                supportedConsumers: ["team-a"],
                compatibilityWindow: "Two minor releases",
                consumerValidation: ["npx nx run-many -t lint,build"],
                consumerSuites: [],
            },
        ];
        const second = baseRecord("team-b", "core");
        second.sharedPackages = [
            {
                package: "@widget-kit/demo",
                path: "libs/widget-kit/other",
                maintainers: ["team-b"],
                reviewers: ["team-b"],
                supportedConsumers: ["team-b"],
                compatibilityWindow: "Two minor releases",
                consumerValidation: ["npx nx run-many -t lint,build"],
                consumerSuites: [],
            },
        ];
        writeFileSync(
            path.join(root, "configuration/projects/team-a.json"),
            JSON.stringify(first, null, 4),
        );
        writeFileSync(
            path.join(root, "configuration/projects/team-b.json"),
            JSON.stringify(second, null, 4),
        );

        const { errors } = readProjectRegistry(root);
        assert.ok(
            errors.some((error) =>
                error.includes(
                    'shared package "@widget-kit/demo" is also declared by team-a',
                ),
            ),
        );
    });
});

test("hasProject supports maps and object registries", () => {
    const map = new Map([["alpha", {}]]);
    assert.equal(hasProject(map, "alpha"), true);
    assert.equal(hasProject(map, "beta"), false);
    const registry = { alpha: {} };
    assert.equal(hasProject(registry, "alpha"), true);
    assert.equal(hasProject(registry, "beta"), false);
    assert.equal(hasProject(Object.create(null), "toString"), false);
    assert.equal(hasProject(null, "alpha"), false);
});

test("workflow-owned app folders get their owner project in generated CODEOWNERS", () => {
    const riskRecord = baseRecord("risk-project", "risk-management");
    riskRecord.maintainers = ["team-risk-management"];
    const records = new Map([
        [
            "research-project",
            baseRecord("research-project", "investment-research"),
        ],
        ["risk-project", riskRecord],
    ]);
    const content = buildCodeownersContent({
        registry: records,
        projects: [],
        appOwners: [
            {
                directory: "configuration/apps/core-dashboard",
                projectId: "risk-project",
            },
        ],
    });
    assert.match(
        content,
        /\/configuration\/apps\/core-dashboard\/ @showcase\/team-risk-management/,
    );
    assert.match(content, /\/configuration\/apps\/ @showcase\/team-core/);
    assert.ok(
        content.indexOf("/configuration/apps/core-dashboard/") >
            content.indexOf("/configuration/apps/"),
    );
});

test("maintainer transfer changes CODEOWNERS without changing stable identities", () => {
    withWorkspace((root) => {
        const record = baseRecord("research-project", "investment-research");
        record.e2eSuites = [];
        const projects = [
            {
                directory:
                    "apps/widgets/investment-research/issuer-research/example",
                projectId: "research-project",
            },
        ];
        const before = buildCodeownersContent({
            registry: new Map([["research-project", record]]),
            projects,
        });

        const transferred = {
            ...record,
            maintainers: ["team-new-owner"],
            reviewers: ["team-new-owner"],
            releaseApprovers: { preview: ["team-new-owner"] },
        };
        assert.deepEqual(
            validateProjectRecord(transferred, "research-project.json", root),
            [],
        );
        const after = buildCodeownersContent({
            registry: new Map([["research-project", transferred]]),
            projects,
        });
        assert.match(
            before,
            /apps\/widgets\/investment-research\/issuer-research\/example\/ @showcase\/team-core/,
        );
        assert.match(
            after,
            /apps\/widgets\/investment-research\/issuer-research\/example\/ @showcase\/team-new-owner/,
        );
        assert.equal(transferred.projectId, record.projectId);
        assert.equal(
            projects[0].directory,
            "apps/widgets/investment-research/issuer-research/example",
        );
    });
});
