import assert from "node:assert/strict";
import test from "node:test";
import {
    loadWorkspaceInventory,
    readWidgetGrouping,
} from "./widget-inventory.mjs";

test("moved widget remotes keep stable Nx names, containers, ports and types", () => {
    const inventory = loadWorkspaceInventory();
    assert.deepEqual(inventory.errors, []);
    const expected = {
        "chart-demo": {
            directory: "apps/widgets/core/data-display/chart-demo",
            projectName: "widgets-chart-demo",
            container: "widgets_chart_demo",
            port: 4208,
        },
        "config-chart": {
            directory: "apps/widgets/core/data-display/config-chart",
            projectName: "widgets-config-chart",
            container: "widgets_config_chart",
            port: 4210,
        },
        "config-grid": {
            directory: "apps/widgets/core/data-display/config-grid",
            projectName: "widgets-config-grid",
            container: "widgets_config_grid",
            port: 4209,
        },
        "ai-chat-demo": {
            directory: "apps/widgets/core/collaboration/ai-chat-demo",
            projectName: "widgets-ai-chat-demo",
            container: "widgets_ai_chat_demo",
            port: 4207,
        },
        "core-doc-viewer": {
            directory: "apps/widgets/core/data-display/core-doc-viewer",
            projectName: "widgets-core-doc-viewer",
            container: "widgets_core_doc_viewer",
            port: 4213,
        },
        "core-filter": {
            directory: "apps/widgets/core/data-discovery/core-filter",
            projectName: "widgets-core-filter",
            container: "widgets_core_filter",
            port: 4206,
        },
        "grid-demo": {
            directory: "apps/widgets/core/data-display/grid-demo",
            projectName: "widgets-grid-demo",
            container: "widgets_grid_demo",
            port: 4205,
        },
        "message-logger": {
            directory: "apps/widgets/core/messaging/message-logger",
            projectName: "widgets-message-logger",
            container: "widgets_message_logger",
            port: 4203,
        },
        "receive-message": {
            directory: "apps/widgets/core/messaging/receive-message",
            projectName: "widgets-receive-message",
            container: "widgets_receive_message",
            port: 4201,
        },
        "send-message": {
            directory: "apps/widgets/core/messaging/send-message",
            projectName: "widgets-send-message",
            container: "widgets_send_message",
            port: 4202,
        },
        "showcase-console": {
            directory: "apps/widgets/core/diagnostics/showcase-console",
            projectName: "widgets-showcase-console",
            container: "widgets_showcase_console",
            port: 4204,
        },
    };
    assert.equal(inventory.widgets.length, Object.keys(expected).length);
    for (const [type, values] of Object.entries(expected)) {
        const widget = inventory.widgets.find(
            (candidate) => candidate.metadata.type === type,
        );
        assert.ok(widget, `missing widget ${type}`);
        assert.equal(widget.layout, "grouped");
        assert.equal(widget.directory, values.directory);
        assert.equal(widget.projectName, values.projectName);
        assert.equal(widget.container, values.container);
        assert.equal(widget.port, values.port);
        assert.equal(widget.domainDirectory !== null, true);
        assert.equal(widget.widgetGroupDirectory !== null, true);
    }
});

test("maps each widget remote to its registered capability group", () => {
    const grouping = readWidgetGrouping();
    assert.equal(grouping.size, 11);
    assert.deepEqual(grouping.get("config-grid"), {
        domainId: "core",
        widgetGroupId: "data-display",
        widgetGroupName: "Data display",
    });
    assert.deepEqual(grouping.get("config-chart"), {
        domainId: "core",
        widgetGroupId: "data-display",
        widgetGroupName: "Data display",
    });
    assert.deepEqual(grouping.get("grid-demo"), {
        domainId: "core",
        widgetGroupId: "data-display",
        widgetGroupName: "Data display",
    });
    assert.deepEqual(grouping.get("core-doc-viewer"), {
        domainId: "core",
        widgetGroupId: "data-display",
        widgetGroupName: "Data display",
    });
    assert.deepEqual(grouping.get("ai-chat-demo"), {
        domainId: "core",
        widgetGroupId: "collaboration",
        widgetGroupName: "Collaboration",
    });
    assert.deepEqual(grouping.get("core-filter"), {
        domainId: "core",
        widgetGroupId: "data-discovery",
        widgetGroupName: "Data discovery",
    });
});
