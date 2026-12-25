import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
    buildDevelopmentManifest,
    discoverWidgets,
    readWidgetInventory,
} from "./widget-discovery.mjs";
import { parseWidgetSelection, selectWidgets } from "./widget-selection.mjs";

function writeWidget(
    root,
    directory,
    {
        projectName,
        container,
        port,
        type,
        projectId,
        domainId,
    },
) {
    const widgetDirectory = path.join(root, "apps/widgets", directory);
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

test("discovers flat and nested widget remotes", () => {
    withWorkspace((root) => {
        writeWidget(root, "flat-widget", {
            projectName: "widgets-flat-widget",
            container: "widgets_flat_widget",
            port: 4201,
            type: "flat-widget",
            projectId: "example-project",
            domainId: "core",
        });
        writeWidget(root, "core/nested-widget", {
            projectName: "widgets-nested-widget",
            container: "widgets_nested_widget",
            port: 4202,
            type: "nested-widget",
            projectId: "example-project",
            domainId: "core",
        });

        const { widgets, errors } = readWidgetInventory(root);
        assert.deepEqual(errors, []);
        assert.equal(widgets.length, 2);
        const flat = widgets.find((widget) => widget.widgetType === "flat-widget");
        const nested = widgets.find(
            (widget) => widget.widgetType === "nested-widget",
        );
        assert.equal(flat.layout, "flat");
        assert.equal(flat.directory, "flat-widget");
        assert.equal(flat.relativePath, "flat-widget");
        assert.equal(flat.path, "apps/widgets/flat-widget");
        assert.equal(nested.layout, "nested");
        assert.equal(nested.directory, "nested-widget");
        assert.equal(nested.relativePath, "core/nested-widget");
        assert.equal(nested.path, "apps/widgets/core/nested-widget");
        assert.equal(nested.domainId, "core");
    });
});

test("rejects duplicate Nx project, widget type, container and port entries", () => {
    withWorkspace((root) => {
        writeWidget(root, "core/first-widget", {
            projectName: "widgets-shared",
            container: "widgets_first_widget",
            port: 4201,
            type: "first-widget",
            projectId: "example-project",
            domainId: "core",
        });
        writeWidget(root, "core/second-widget", {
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
        assert.ok(errors.some((error) => error.includes("Duplicate widget type")));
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

test("rejects nested domain folder mismatches and unsupported depth", () => {
    withWorkspace((root) => {
        writeWidget(root, "core/mismatched-widget", {
            projectName: "widgets-mismatched-widget",
            container: "widgets_mismatched_widget",
            port: 4201,
            type: "mismatched-widget",
            projectId: "example-project",
            domainId: "investment-research",
        });
        writeWidget(root, "core/extra/too-deep-widget", {
            projectName: "widgets-too-deep-widget",
            container: "widgets_too_deep_widget",
            port: 4202,
            type: "too-deep-widget",
            projectId: "example-project",
            domainId: "core",
        });

        const { errors } = readWidgetInventory(root);
        assert.ok(
            errors.some((error) =>
                error.includes("must match domain tag"),
            ),
        );
        assert.ok(
            errors.some((error) =>
                error.includes("apps/widgets/<domain>/<widget>"),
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
            relativePath: "core/send-message",
            path: "apps/widgets/core/send-message",
            project: "widgets-send-message",
            container: "widgets_send_message",
            widgetType: "send-message",
            projectId: "showcase-examples",
            domainId: "core",
        },
        {
            directory: "security-search",
            relativePath: "investment-research/security-search",
            path: "apps/widgets/investment-research/security-search",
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
            widgets: ["core/send-message"],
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
    assert.equal(
        selectWidgets(widgets, { widgets: [], projects: [] }).length,
        2,
    );
    assert.throws(
        () => selectWidgets(widgets, { widgets: [], projects: ["missing"] }),
        /unknown project selection: missing/,
    );
    assert.deepEqual(
        parseWidgetSelection(["--widgets=send-message", "--project=issuer-research"], {}),
        { widgets: ["send-message"], projects: ["issuer-research"] },
    );
    assert.deepEqual(
        parseWidgetSelection([], {
            LOCAL_WIDGETS: "send-message,core-grid",
            LOCAL_PROJECTS: "issuer-research",
        }),
        {
            widgets: ["send-message", "core-grid"],
            projects: ["issuer-research"],
        },
    );
});
