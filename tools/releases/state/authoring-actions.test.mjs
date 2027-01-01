import assert from "node:assert/strict";
import test from "node:test";
import {
    registerReleaseDescriptor,
    setWidgetDisabled,
} from "./authoring-actions.mjs";
import {
    NOW,
    descriptorByRelease,
    fixtureContext,
    session,
} from "./release-test-helpers.mjs";

test("release registration validates content, team access and immutability", () => {
    const { state, context, configuration } = fixtureContext();
    const base = {
        state,
        ...context,
        session: session("maintainer", ["team-investment-research"]),
        nowIso: NOW,
    };
    assert.deepEqual(registerReleaseDescriptor({ ...base, descriptor: null }), {
        ok: false,
        status: 400,
        error: "Release descriptor must be a JSON object.",
    });
    assert.deepEqual(registerReleaseDescriptor({ ...base, descriptor: {} }), {
        ok: false,
        status: 400,
        error: "Release descriptor requires projectId and releaseId.",
    });
    const descriptor = structuredClone(
        descriptorByRelease(
            configuration.releases,
            "issuer-research",
            "issuer-research-1.0.0",
        ),
    );
    assert.equal(
        registerReleaseDescriptor({
            ...base,
            descriptor: { ...descriptor, projectId: "missing-project" },
            session: session("maintainer", ["team-core"]),
        }).status,
        404,
    );
    assert.equal(
        registerReleaseDescriptor({
            ...base,
            descriptor,
            session: session("outsider", ["team-core"]),
        }).status,
        403,
    );
    assert.equal(
        registerReleaseDescriptor({
            ...base,
            descriptor: { ...structuredClone(descriptor), schemaVersion: 2 },
        }).status,
        400,
    );
    assert.match(
        registerReleaseDescriptor({ ...base, descriptor }).error,
        /already exists and is immutable/,
    );
    const newDescriptor = {
        ...structuredClone(descriptor),
        releaseId: "issuer-research-9.9.9",
    };
    const registered = registerReleaseDescriptor({
        ...base,
        descriptor: newDescriptor,
    });
    assert.equal(registered.ok, true);
    assert.deepEqual(state.releaseAudit.entries.at(-1), {
        action: "register-release",
        environment: null,
        projectId: "issuer-research",
        releaseId: "issuer-research-9.9.9",
        actor: "maintainer",
        actorTeams: ["team-investment-research"],
        at: NOW,
    });
});

test("widget availability disables, restores and validates the audited control", () => {
    const { state, context } = fixtureContext();
    const pristine = structuredClone(state);
    const base = {
        state,
        registry: context.registry,
        hostProfile: context.hostProfile,
        environment: "development",
        widgetType: "security-search",
        disabled: true,
        expectedCatalogueRevision: 1,
        reason: "Broken remote",
        session: session("admin", ["team-core", "team-investment-research"]),
        nowIso: NOW,
    };
    assert.equal(
        setWidgetDisabled({
            ...base,
            session: session("analyst", ["team-investment-research"]),
        }).status,
        403,
    );
    assert.equal(setWidgetDisabled({ ...base, reason: "" }).status, 400);
    assert.equal(
        setWidgetDisabled({ ...base, expectedCatalogueRevision: 99 }).status,
        409,
    );
    const disabled = setWidgetDisabled(base);
    assert.equal(disabled.ok, true);
    assert.equal(disabled.catalogue.catalogueRevision, 2);
    assert.equal(
        disabled.catalogue.entries.find(
            (entry) => entry.widgetType === "security-search",
        ).disabledReason,
        "Broken remote",
    );
    assert.equal(disabled.auditEntry.action, "disable");
    const restored = setWidgetDisabled({
        ...base,
        disabled: false,
        expectedCatalogueRevision: 2,
        reason: "Restored",
    });
    assert.equal(restored.ok, true);
    assert.equal(restored.catalogue.catalogueRevision, 3);
    assert.equal(restored.auditEntry.action, "restore");
    const adminBase = { ...base, session: session("admin", ["team-core"]) };
    assert.equal(
        setWidgetDisabled({ ...adminBase, disabled: "yes" }).error,
        "disabled must be a boolean.",
    );
    assert.equal(
        setWidgetDisabled({
            ...adminBase,
            state: structuredClone(pristine),
            widgetType: "missing-widget",
        }).error,
        'Widget "missing-widget" is not active in environment "development".',
    );
    assert.equal(
        setWidgetDisabled({
            ...adminBase,
            state: structuredClone(pristine),
            disabled: false,
        }).error,
        'Widget "security-search" is not disabled in environment "development".',
    );
    const invalidCatalogueState = structuredClone(state);
    const portfolioDescriptor = invalidCatalogueState.releases.descriptors.find(
        (d) =>
            d.projectId === "portfolio-exposure" &&
            d.releaseId === "portfolio-exposure-1.1.0",
    );
    portfolioDescriptor.widgets[0].widgetType = "security-search";
    portfolioDescriptor.widgets[0].container = "widgets_security_search";
    assert.equal(
        setWidgetDisabled({
            ...adminBase,
            state: invalidCatalogueState,
            expectedCatalogueRevision:
                invalidCatalogueState.catalogues.snapshots.development
                    .catalogueRevision,
        }).status,
        400,
    );
});
