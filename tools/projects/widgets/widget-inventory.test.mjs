import assert from "node:assert/strict";
import test from "node:test";
import { loadWorkspaceInventory, readWidgetGrouping } from "./widget-inventory.mjs";

test("moved widget remotes keep stable Nx names, containers, ports and types", () => {
    const inventory = loadWorkspaceInventory();
    assert.deepEqual(inventory.errors, []);
    const expected = {
        "core-chart": {
            directory: "apps/widgets/core/data-display/core-chart",
            projectName: "widgets-core-chart",
            container: "widgets_core_chart",
            port: 4208,
        },
        "core-chat": {
            directory: "apps/widgets/core/collaboration/core-chat",
            projectName: "widgets-core-chat",
            container: "widgets_core_chat",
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
        "core-grid": {
            directory: "apps/widgets/core/data-display/core-grid",
            projectName: "widgets-core-grid",
            container: "widgets_core_grid",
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
        "security-search": {
            directory:
                "apps/widgets/investment-research/issuer-research/security-search",
            projectName: "widgets-security-search",
            container: "widgets_security_search",
            port: 4209,
        },
        "credit-ratings": {
            directory:
                "apps/widgets/investment-research/issuer-research/credit-ratings",
            projectName: "widgets-credit-ratings",
            container: "widgets_credit_ratings",
            port: 4210,
        },
        "portfolio-exposure": {
            directory:
                "apps/widgets/portfolio-management/portfolio-analysis/portfolio-exposure",
            projectName: "widgets-portfolio-exposure",
            container: "widgets_portfolio_exposure",
            port: 4211,
        },
        "order-blotter": {
            directory:
                "apps/widgets/trading-execution/order-management/order-blotter",
            projectName: "widgets-order-blotter",
            container: "widgets_order_blotter",
            port: 4212,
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
    assert.equal(grouping.size, 13);
    assert.deepEqual(grouping.get("security-search"), {
        domainId: "investment-research",
        widgetGroupId: "issuer-research",
        widgetGroupName: "Issuer research",
    });
    assert.deepEqual(grouping.get("core-grid"), {
        domainId: "core",
        widgetGroupId: "data-display",
        widgetGroupName: "Data display",
    });
    assert.deepEqual(grouping.get("core-doc-viewer"), {
        domainId: "core",
        widgetGroupId: "data-display",
        widgetGroupName: "Data display",
    });
    assert.deepEqual(grouping.get("order-blotter"), {
        domainId: "trading-execution",
        widgetGroupId: "order-management",
        widgetGroupName: "Order management",
    });
});
