import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
    deployProjectWidgets,
    formatDeployedProjectSummary,
    parseArguments,
} from "./deploy-widgets.mjs";
import { buildWidgetDeploymentPlan } from "./resolve-widget-deployment.mjs";
import { workspaceRoot } from "./repository/git.mjs";
import { computeDirectoryDigest } from "../releases/publishing/registry-assets.mjs";

function withTempDirectory(callback) {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), "deploy-widgets-"));
    try {
        return callback(directory);
    } finally {
        fs.rmSync(directory, { recursive: true, force: true });
    }
}

function writeWidgetBuild(buildRoot, widgetType, content) {
    const browserDirectory = path.join(buildRoot, widgetType, "browser");
    fs.mkdirSync(browserDirectory, { recursive: true });
    fs.writeFileSync(
        path.join(browserDirectory, "index.html"),
        content,
        "utf8",
    );
    fs.writeFileSync(
        path.join(browserDirectory, "remoteEntry.js"),
        `// ${widgetType}\n`,
        "utf8",
    );
    return browserDirectory;
}

function snapshotDirectory(directory) {
    const files = {};
    const walk = (current) => {
        for (const entry of fs
            .readdirSync(current, { withFileTypes: true })
            .sort((first, second) => first.name.localeCompare(second.name))) {
            const entryPath = path.join(current, entry.name);
            if (entry.isDirectory()) {
                walk(entryPath);
            } else if (entry.isFile()) {
                files[path.relative(directory, entryPath)] = fs.readFileSync(
                    entryPath,
                    "utf8",
                );
            }
        }
    };
    if (fs.existsSync(directory)) {
        walk(directory);
    }
    return files;
}

function issuerPlan() {
    return buildWidgetDeploymentPlan({
        environment: "mock",
        selection: { project: "issuer-research" },
        version: "2.0.0-mock.9",
        reason: "Mock publisher test",
        env: {},
        buildCommit: "abcdef1234567",
        generatedAt: "2026-12-27T00:00:00.000Z",
    });
}

test("mock publisher writes manifest, proposed descriptor and staged assets with digests", () => {
    withTempDirectory((tempRoot) => {
        const buildRoot = path.join(tempRoot, "build");
        const outputRoot = path.join(tempRoot, "output");
        const creditRatingsDirectory = writeWidgetBuild(
            buildRoot,
            "credit-ratings",
            "<html>credit-ratings</html>",
        );
        const securitySearchDirectory = writeWidgetBuild(
            buildRoot,
            "security-search",
            "<html>security-search</html>",
        );
        const releasesBefore = snapshotDirectory(
            path.join(workspaceRoot, "configuration", "releases"),
        );
        const environmentsBefore = snapshotDirectory(
            path.join(workspaceRoot, "configuration", "environments"),
        );

        const plan = issuerPlan();
        const result = deployProjectWidgets({
            plan,
            projectId: "issuer-research",
            environment: "mock",
            env: {
                GITHUB_REPOSITORY: "owner/repository",
                GITHUB_RUN_ID: "123",
                GITHUB_RUN_NUMBER: "9",
                GITHUB_SERVER_URL: "https://github.com",
            },
            buildRootPath: buildRoot,
            outputRootPath: outputRoot,
            generatedAt: "2026-12-27T01:02:03.000Z",
        });

        const manifest = JSON.parse(
            fs.readFileSync(result.manifestPath, "utf8"),
        );
        assert.equal(manifest.environment, "mock");
        assert.equal(manifest.publisher, "mock");
        assert.equal(manifest.projectId, "issuer-research");
        assert.equal(manifest.domainId, "investment-research");
        assert.equal(manifest.releaseId, "issuer-research-2.0.0-mock.9");
        assert.equal(manifest.version, "2.0.0-mock.9");
        assert.equal(manifest.buildCommit, "abcdef1234567");
        assert.equal(manifest.generatedAt, "2026-12-27T01:02:03.000Z");
        assert.equal(manifest.reason, "Mock publisher test");
        assert.deepEqual(manifest.requiredIntegrationSuites, [
            "tests/compositions/research-workspace.spec.ts",
        ]);
        assert.equal(manifest.run.runId, "123");
        assert.equal(
            manifest.run.runUrl,
            "https://github.com/owner/repository/actions/runs/123",
        );
        assert.equal(
            manifest.destination.origin,
            "https://widgets.mock.invalid",
        );
        assert.deepEqual(
            manifest.widgets.map((widget) => widget.widgetType),
            ["credit-ratings", "security-search"],
        );
        const creditManifest = manifest.widgets.find(
            (widget) => widget.widgetType === "credit-ratings",
        );
        assert.equal(
            creditManifest.digest,
            computeDirectoryDigest(creditRatingsDirectory),
        );
        assert.equal(
            creditManifest.plannedRemoteEntry,
            "https://widgets.mock.invalid/widgets/mock/issuer-research/credit-ratings/2.0.0-mock.9/remoteEntry.js",
        );
        const securityManifest = manifest.widgets.find(
            (widget) => widget.widgetType === "security-search",
        );
        assert.equal(
            securityManifest.digest,
            computeDirectoryDigest(securitySearchDirectory),
        );
        assert.ok(
            fs.existsSync(
                path.join(
                    outputRoot,
                    "issuer-research",
                    "widgets",
                    "credit-ratings",
                    "2.0.0-mock.9",
                    "index.html",
                ),
            ),
        );

        const descriptor = JSON.parse(
            fs.readFileSync(result.descriptorPath, "utf8"),
        );
        assert.equal(descriptor.schemaVersion, 1);
        assert.equal(descriptor.projectId, "issuer-research");
        assert.equal(descriptor.releaseId, "issuer-research-2.0.0-mock.9");
        assert.equal(descriptor.buildCommit, "abcdef1234567");
        assert.deepEqual(descriptor.testEvidence, []);
        assert.equal(descriptor.widgets.length, 2);
        assert.equal(
            descriptor.widgets[0].digest,
            computeDirectoryDigest(creditRatingsDirectory),
        );
        assert.equal(
            descriptor.widgets[0].remoteEntry,
            "https://widgets.mock.invalid/widgets/mock/issuer-research/credit-ratings/2.0.0-mock.9/remoteEntry.js",
        );

        const summary = formatDeployedProjectSummary(result);
        assert.match(summary, /Widgets deployed to mock: issuer-research/);
        assert.match(summary, /credit-ratings/);
        assert.match(summary, /widgets-credit-ratings/);
        assert.match(summary, /sha256:/);
        assert.match(summary, /https:\/\/widgets\.mock\.invalid/);

        assert.deepEqual(
            snapshotDirectory(
                path.join(workspaceRoot, "configuration", "releases"),
            ),
            releasesBefore,
        );
        assert.deepEqual(
            snapshotDirectory(
                path.join(workspaceRoot, "configuration", "environments"),
            ),
            environmentsBefore,
        );
    });
});

test("mock publisher rejects missing widget build outputs", () => {
    withTempDirectory((tempRoot) => {
        const emptyBuildRoot = path.join(tempRoot, "build");
        fs.mkdirSync(emptyBuildRoot, { recursive: true });
        assert.throws(
            () =>
                deployProjectWidgets({
                    plan: issuerPlan(),
                    projectId: "issuer-research",
                    environment: "mock",
                    env: {},
                    buildRootPath: emptyBuildRoot,
                    outputRootPath: path.join(tempRoot, "output"),
                }),
            (error) => {
                assert.match(error.message, /build output verification failed/);
                assert.match(
                    error.message,
                    /Built widget assets for "credit-ratings" are missing/,
                );
                assert.match(
                    error.message,
                    /Built widget assets for "security-search" are missing/,
                );
                return true;
            },
        );
    });
});

test("deploy entry point rejects unimplemented environments with an adapter error", () => {
    withTempDirectory((tempRoot) => {
        const plan = issuerPlan();
        const previewPlan = { ...plan, environment: "preview" };
        assert.throws(
            () =>
                deployProjectWidgets({
                    plan: previewPlan,
                    projectId: "issuer-research",
                    environment: "preview",
                    env: {},
                    buildRootPath: path.join(tempRoot, "build"),
                    outputRootPath: path.join(tempRoot, "output"),
                }),
            /Widget deployment environment "preview" is not configured/,
        );
    });
});

test("parses deploy arguments, environment fallbacks and rejects invalid input", () => {
    assert.deepEqual(
        parseArguments([], {
            DEPLOY_PROJECT_ID: "issuer-research",
            WIDGET_DEPLOY_ENVIRONMENT: "mock",
        }),
        {
            plan: "deployment-plan.json",
            project: "issuer-research",
            environment: "mock",
            verifyBuilds: false,
            githubSummary: false,
            json: false,
            buildRoot: null,
            outputRoot: null,
        },
    );
    assert.deepEqual(
        parseArguments(
            [
                "--plan",
                "plan.json",
                "--project=issuer-research",
                "--environment",
                "mock",
                "--build-root=build",
                "--output-root",
                "out",
                "--verify-builds",
                "--github-summary",
                "--json",
            ],
            {},
        ),
        {
            plan: "plan.json",
            project: "issuer-research",
            environment: "mock",
            verifyBuilds: true,
            githubSummary: true,
            json: true,
            buildRoot: "build",
            outputRoot: "out",
        },
    );
    assert.throws(
        () => parseArguments(["--plan"], {}),
        /Missing value for --plan\./,
    );
    assert.throws(
        () => parseArguments(["--project"], {}),
        /Missing value for --project\./,
    );
    assert.throws(
        () => parseArguments(["--bogus"], { DEPLOY_PROJECT_ID: "p" }),
        /Unknown argument "--bogus"\./,
    );
    assert.throws(
        () => parseArguments(["positional"], { DEPLOY_PROJECT_ID: "p" }),
        /Unknown argument "positional"\./,
    );
    assert.throws(
        () => parseArguments([], {}),
        /Provide --project <projectId> or DEPLOY_PROJECT_ID\./,
    );
    assert.throws(
        () => parseArguments(["--project="], {}),
        /Provide --project <projectId> or DEPLOY_PROJECT_ID\./,
    );
});

test("deploy rejects invalid plans, missing projects and unknown widget types", () => {
    assert.throws(
        () => deployProjectWidgets({}),
        /Provide a widget deployment plan object\./,
    );
    const plan = issuerPlan();
    assert.throws(
        () => deployProjectWidgets({ plan, projectId: "" }),
        /Provide a projectId to deploy\./,
    );
    assert.throws(
        () =>
            deployProjectWidgets({
                plan,
                projectId: "issuer-research",
                environment: "preview",
                env: {},
            }),
        /Environment "preview" does not match the deployment plan environment "mock"\./,
    );
    assert.throws(
        () =>
            deployProjectWidgets({
                plan,
                projectId: "missing-project",
                environment: "mock",
                env: {},
            }),
        /Project "missing-project" is not part of the deployment plan\. Available projects: issuer-research\./,
    );
    withTempDirectory((tempRoot) => {
        const buildRoot = path.join(tempRoot, "build");
        writeWidgetBuild(buildRoot, "missing-widget", "missing");
        writeWidgetBuild(buildRoot, "credit-ratings", "credit");
        const unknownWidgetPlan = {
            ...plan,
            projects: [
                {
                    ...plan.projects[0],
                    widgets: [
                        {
                            ...plan.projects[0].widgets[0],
                            widgetType: "missing-widget",
                        },
                    ],
                },
            ],
        };
        assert.throws(
            () =>
                deployProjectWidgets({
                    plan: unknownWidgetPlan,
                    projectId: "issuer-research",
                    environment: "mock",
                    env: {},
                    buildRootPath: buildRoot,
                    outputRootPath: path.join(tempRoot, "output"),
                }),
            /Widget type "missing-widget" is not in the workspace widget inventory\./,
        );
        const invalidVersionPlan = {
            ...plan,
            projects: [
                {
                    ...plan.projects[0],
                    widgets: [
                        {
                            ...plan.projects[0].widgets[0],
                            widgetType: "credit-ratings",
                            version: "not-semver",
                        },
                    ],
                },
            ],
        };
        assert.throws(
            () =>
                deployProjectWidgets({
                    plan: invalidVersionPlan,
                    projectId: "issuer-research",
                    environment: "mock",
                    env: {},
                    buildRootPath: buildRoot,
                    outputRootPath: path.join(tempRoot, "output"),
                }),
            /Proposed release descriptor for project "issuer-research" is invalid:[\s\S]*version must be a semver version/,
        );
    });
});
