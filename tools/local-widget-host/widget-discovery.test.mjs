import assert from "node:assert/strict";
import {
    existsSync,
    mkdtempSync,
    mkdirSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
    buildDevelopmentManifest,
    discoverWidgets,
    readWidgetInventory,
} from "./widget-discovery.mjs";
import { parseWidgetSelection, selectWidgets } from "./widget-selection.mjs";

function ensureGroup(root, domainId, groupId) {
    const directory = path.join(root, "configuration", "domains");
    mkdirSync(directory, { recursive: true });
    const filePath = path.join(directory, `${domainId}.json`);
    const record = existsSync(filePath)
        ? JSON.parse(readFileSync(filePath, "utf8"))
        : { schemaVersion: 1, domainId, widgetGroups: [] };
    if (!record.widgetGroups.some((group) => group.id === groupId)) {
        record.widgetGroups.push({
            id: groupId,
            name: groupId,
            description: "Test group",
        });
        writeFileSync(filePath, JSON.stringify(record, null, 4));
    }
}

function writeWidget(
    root,
    directory,
    { projectName, container, port, type, projectId, domainId },
) {
    const widgetDirectory = path.join(root, "apps/widgets", directory);
    const segments = directory.split("/");
    if (segments.length >= 2 && segments[1]) {
        ensureGroup(root, segments[0], segments[1]);
    }
    mkdirSync(path.join(widgetDirectory, "src/app/constants"), {
        recursive: true,
    });
    const tags = [
        "scope:widgets",
        "type:widget-remote",
        ...(projectId ? [`project:${projectId}`] : []),
        ...(domainId ? [`domain:${domainId}`] : []),
    ];
    writeFileSync(
        path.join(widgetDirectory, "project.json"),
        JSON.stringify(
            {
                name: projectName,
                sourceRoot: `apps/widgets/${directory}/src`,
                tags,
            },
            null,
            4,
        ),
    );
    writeFileSync(
        path.join(widgetDirectory, "module-federation.config.ts"),
        `export default { name: "${container}" };\n`,
    );
    writeFileSync(
        path.join(widgetDirectory, "rspack.config.ts"),
        `export default { options: { devServer: { port: ${port} } } };\n`,
    );
    const metadataName = path.posix.basename(directory);
    writeFileSync(
        path.join(
            widgetDirectory,
            "src/app/constants",
            `${metadataName}.metadata.ts`,
        ),
        `export default {
    type: ${JSON.stringify(type)},
    name: "Test Widget",
    description: "Test widget",
    category: "Test",
    tags: [],
    publishes: [],
    subscribes: [],
};
`,
    );
}

function withWorkspace(callback) {
    const root = mkdtempSync(path.join(os.tmpdir(), "widget-inventory-"));
    try {
        callback(root);
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
}

test("discovers grouped widget remotes", () => {
    withWorkspace((root) => {
        writeWidget(root, "core/examples/first-widget", {
            projectName: "widgets-first-widget",
            container: "widgets_first_widget",
            port: 4201,
            type: "first-widget",
            projectId: "example-project",
            domainId: "core",
        });
        writeWidget(root, "investment-research/issuer-research/second-widget", {
            projectName: "widgets-second-widget",
            container: "widgets_second_widget",
            port: 4202,
            type: "second-widget",
            projectId: "example-project",
            domainId: "investment-research",
        });

        const { widgets, errors } = readWidgetInventory(root);
        assert.deepEqual(errors, []);
        assert.equal(widgets.length, 2);
        const first = widgets.find(
            (widget) => widget.widgetType === "first-widget",
        );
        const second = widgets.find(
            (widget) => widget.widgetType === "second-widget",
        );
        assert.equal(first.layout, "grouped");
        assert.equal(first.directory, "first-widget");
        assert.equal(first.relativePath, "core/examples/first-widget");
        assert.equal(first.path, "apps/widgets/core/examples/first-widget");
        assert.equal(first.domainId, "core");
        assert.equal(first.widgetGroupId, "examples");
        assert.equal(first.widgetGroupName, "examples");
        assert.equal(second.layout, "grouped");
        assert.equal(second.directory, "second-widget");
        assert.equal(
            second.relativePath,
            "investment-research/issuer-research/second-widget",
        );
        assert.equal(
            second.path,
            "apps/widgets/investment-research/issuer-research/second-widget",
        );
        assert.equal(second.domainId, "investment-research");
        assert.equal(second.widgetGroupId, "issuer-research");
        assert.equal(second.widgetGroupName, "issuer-research");
    });
});

test("rejects duplicate Nx project, widget type, container and port entries", () => {
    withWorkspace((root) => {
        writeWidget(root, "core/examples/first-widget", {
            projectName: "widgets-shared",
            container: "widgets_first_widget",
            port: 4201,
            type: "first-widget",
            projectId: "example-project",
            domainId: "core",
        });
        writeWidget(root, "core/examples/second-widget", {
            projectName: "widgets-shared",
            container: "widgets_first_widget",
            port: 4201,
            type: "first-widget",
            projectId: "example-project",
            domainId: "core",
        });

        const { errors } = readWidgetInventory(root);
        assert.ok(
            errors.some((error) => error.includes("Duplicate Nx project name")),
        );
        assert.ok(
            errors.some((error) => error.includes("Duplicate widget type")),
        );
        assert.ok(
            errors.some((error) =>
                error.includes("Duplicate federation container"),
            ),
        );
        assert.ok(
            errors.some((error) =>
                error.includes("Duplicate widget dev server port"),
            ),
        );
    });
});

test("rejects grouped domain folder mismatches and unsupported depth", () => {
    withWorkspace((root) => {
        writeWidget(root, "core/examples/mismatched-widget", {
            projectName: "widgets-mismatched-widget",
            container: "widgets_mismatched_widget",
            port: 4201,
            type: "mismatched-widget",
            projectId: "example-project",
            domainId: "investment-research",
        });
        writeWidget(root, "core/extra/deep/too-deep-widget", {
            projectName: "widgets-too-deep-widget",
            container: "widgets_too_deep_widget",
            port: 4202,
            type: "too-deep-widget",
            projectId: "example-project",
            domainId: "core",
        });

        const { errors } = readWidgetInventory(root);
        assert.ok(
            errors.some((error) => error.includes("must match domain tag")),
        );
        assert.ok(
            errors.some((error) =>
                error.includes("apps/widgets/<domain>/<widget-group>/<widget>"),
            ),
        );
        assert.throws(
            () => discoverWidgets(root),
            /Widget inventory is invalid/,
        );
    });
});

test("builds the development manifest from discovered widgets", () => {
    const widgets = [
        {
            port: 4202,
            container: "widgets_two",
        },
        {
            port: 4201,
            container: "widgets_one",
        },
    ];
    assert.deepEqual(buildDevelopmentManifest(widgets), {
        widgets_one: "http://localhost:4201/remoteEntry.js",
        widgets_two: "http://localhost:4202/remoteEntry.js",
    });
});

test("selects widgets by widget, project and environment selection", () => {
    const widgets = [
        {
            directory: "send-message",
            relativePath: "core/messaging/send-message",
            path: "apps/widgets/core/messaging/send-message",
            project: "widgets-send-message",
            container: "widgets_send_message",
            widgetType: "send-message",
            projectId: "showcase-examples",
            domainId: "core",
        },
        {
            directory: "security-search",
            relativePath: "investment-research/issuer-research/security-search",
            path: "apps/widgets/investment-research/issuer-research/security-search",
            project: "widgets-security-search",
            container: "widgets_security_search",
            widgetType: "security-search",
            projectId: "issuer-research",
            domainId: "investment-research",
        },
    ];

    assert.deepEqual(
        selectWidgets(widgets, { widgets: ["send-message"], projects: [] }).map(
            (widget) => widget.widgetType,
        ),
        ["send-message"],
    );
    assert.deepEqual(
        selectWidgets(widgets, {
            widgets: ["core/messaging/send-message"],
            projects: [],
        }).map((widget) => widget.widgetType),
        ["send-message"],
    );
    assert.deepEqual(
        selectWidgets(widgets, {
            widgets: [],
            projects: ["issuer-research"],
        }).map((widget) => widget.widgetType),
        ["security-search"],
    );
    assert.deepEqual(
        selectWidgets(widgets, {
            widgets: ["send-message"],
            projects: ["issuer-research"],
        }).map((widget) => widget.widgetType),
        ["send-message", "security-search"],
    );
    assert.deepEqual(
        selectWidgets(widgets, {
            widgets: [],
            projects: [],
            domains: ["investment-research"],
        }).map((widget) => widget.widgetType),
        ["security-search"],
    );
    assert.deepEqual(
        selectWidgets(widgets, {
            widgets: ["send-message"],
            domains: ["investment-research"],
        }).map((widget) => widget.widgetType),
        ["send-message", "security-search"],
    );
    assert.equal(
        selectWidgets(widgets, { widgets: [], projects: [] }).length,
        2,
    );
    assert.throws(
        () => selectWidgets(widgets, { widgets: [], projects: ["missing"] }),
        /unknown project selection: missing/,
    );
    assert.throws(
        () =>
            selectWidgets(widgets, {
                widgets: [],
                projects: [],
                domains: ["missing"],
            }),
        /unknown domain selection: missing/,
    );
    assert.deepEqual(
        parseWidgetSelection(
            [
                "--widgets=send-message",
                "--project=issuer-research",
                "--domain=core",
            ],
            {},
        ),
        {
            widgets: ["send-message"],
            projects: ["issuer-research"],
            domains: ["core"],
        },
    );
    assert.deepEqual(
        parseWidgetSelection([], {
            LOCAL_WIDGETS: "send-message,core-grid",
            LOCAL_PROJECTS: "issuer-research",
            LOCAL_DOMAINS: "investment-research",
        }),
        {
            widgets: ["send-message", "core-grid"],
            projects: ["issuer-research"],
            domains: ["investment-research"],
        },
    );
});
