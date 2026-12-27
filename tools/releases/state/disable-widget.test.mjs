import assert from "node:assert/strict";
import test from "node:test";
import { setWidgetDisabled } from "./disable-widget.mjs";
import { NOW, fixtureContext, session } from "./release-test-helpers.mjs";

test("catalogue snapshots can disable and restore a widget with an audited core-only control", () => {
    const { state, context } = fixtureContext();
    const analyst = session("analyst", ["team-investment-research"]);
    const admin = session("admin", ["team-core", "team-investment-research"]);
    const snapshot = state.catalogues.snapshots.development;
    assert.equal(snapshot.catalogueRevision, 1);

    const denied = setWidgetDisabled({
        state,
        registry: context.registry,
        hostProfile: context.hostProfile,
        environment: "development",
        widgetType: "security-search",
        disabled: true,
        expectedCatalogueRevision: 1,
        reason: "Broken remote",
        session: analyst,
        nowIso: NOW,
    });
    assert.equal(denied.ok, false);
    assert.equal(denied.status, 403);

    const missingReason = setWidgetDisabled({
        state,
        registry: context.registry,
        hostProfile: context.hostProfile,
        environment: "development",
        widgetType: "security-search",
        disabled: true,
        expectedCatalogueRevision: 1,
        reason: "",
        session: admin,
        nowIso: NOW,
    });
    assert.equal(missingReason.ok, false);
    assert.equal(missingReason.status, 400);

    const stale = setWidgetDisabled({
        state,
        registry: context.registry,
        hostProfile: context.hostProfile,
        environment: "development",
        widgetType: "security-search",
        disabled: true,
        expectedCatalogueRevision: 99,
        reason: "Broken remote",
        session: admin,
        nowIso: NOW,
    });
    assert.equal(stale.ok, false);
    assert.equal(stale.status, 409);

    const disabled = setWidgetDisabled({
        state,
        registry: context.registry,
        hostProfile: context.hostProfile,
        environment: "development",
        widgetType: "security-search",
        disabled: true,
        expectedCatalogueRevision: 1,
        reason: "Broken remote",
        session: admin,
        nowIso: NOW,
    });
    assert.equal(disabled.ok, true);
    assert.equal(disabled.catalogue.catalogueRevision, 2);
    const disabledEntry = disabled.catalogue.entries.find(
        (entry) => entry.widgetType === "security-search",
    );
    assert.equal(disabledEntry.disabled, true);
    assert.equal(disabledEntry.disabledReason, "Broken remote");
    assert.equal(disabled.auditEntry.action, "disable");

    const restored = setWidgetDisabled({
        state,
        registry: context.registry,
        hostProfile: context.hostProfile,
        environment: "development",
        widgetType: "security-search",
        disabled: false,
        expectedCatalogueRevision: 2,
        reason: "Restored after verification",
        session: admin,
        nowIso: NOW,
    });
    assert.equal(restored.ok, true);
    assert.equal(restored.catalogue.catalogueRevision, 3);
    assert.equal(
        restored.catalogue.entries.find(
            (entry) => entry.widgetType === "security-search",
        ).disabled,
        false,
    );
    assert.equal(restored.auditEntry.action, "restore");
});

test("widget availability validates team, flag, reason, revision and active entries", () => {
    const { state, context } = fixtureContext();
    const baseInput = {
        state,
        registry: context.registry,
        hostProfile: context.hostProfile,
        environment: "development",
        widgetType: "security-search",
        disabled: true,
        expectedCatalogueRevision: 1,
        reason: "Broken remote",
        session: session("admin", ["team-core"]),
        nowIso: NOW,
    };
    assert.equal(
        setWidgetDisabled({
            ...baseInput,
            session: session("analyst", ["team-investment-research"]),
        }).status,
        403,
    );
    assert.equal(
        setWidgetDisabled({ ...baseInput, disabled: "yes" }).error,
        "disabled must be a boolean.",
    );
    assert.equal(
        setWidgetDisabled({ ...baseInput, reason: "" }).error,
        "A non-empty reason is required for availability changes.",
    );
    assert.equal(
        setWidgetDisabled({ ...baseInput, expectedCatalogueRevision: -1 })
            .error,
        "expectedCatalogueRevision must be a non-negative integer.",
    );
    const noSnapshotState = structuredClone(state);
    noSnapshotState.catalogues.snapshots.development = undefined;
    assert.equal(
        setWidgetDisabled({ ...baseInput, state: noSnapshotState }).error,
        'No catalogue snapshot exists for environment "development".',
    );
    assert.equal(
        setWidgetDisabled({
            ...baseInput,
            expectedCatalogueRevision: 99,
        }).status,
        409,
    );
    assert.equal(
        setWidgetDisabled({
            ...baseInput,
            widgetType: "missing-widget",
        }).error,
        'Widget "missing-widget" is not active in environment "development".',
    );
    assert.equal(
        setWidgetDisabled({ ...baseInput, disabled: false }).error,
        'Widget "security-search" is not disabled in environment "development".',
    );

    const disabled = setWidgetDisabled(baseInput);
    assert.equal(disabled.ok, true);
    const disabledAgain = setWidgetDisabled({
        ...baseInput,
        expectedCatalogueRevision: 2,
    });
    assert.equal(disabledAgain.ok, true);
    assert.equal(disabledAgain.catalogue.catalogueRevision, 3);
    const restored = setWidgetDisabled({
        ...baseInput,
        disabled: false,
        expectedCatalogueRevision: 3,
    });
    assert.equal(restored.ok, true);
    assert.equal(restored.auditEntry.action, "restore");

    const invalidCatalogueState = structuredClone(state);
    const portfolioDescriptor = invalidCatalogueState.releases.descriptors.find(
        (descriptor) =>
            descriptor.projectId === "portfolio-exposure" &&
            descriptor.releaseId === "portfolio-exposure-1.1.0",
    );
    portfolioDescriptor.widgets[0].widgetType = "security-search";
    portfolioDescriptor.widgets[0].container = "widgets_security_search";
    const invalidCatalogue = setWidgetDisabled({
        ...baseInput,
        state: invalidCatalogueState,
        expectedCatalogueRevision:
            invalidCatalogueState.catalogues.snapshots.development
                .catalogueRevision,
    });
    assert.equal(invalidCatalogue.status, 400);
    assert.match(invalidCatalogue.error, /^Catalogue snapshot is invalid:/);
});
