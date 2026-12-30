import assert from "node:assert/strict";
import test from "node:test";
import { readWidgetGrouping } from "./widget-grouping.mjs";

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
