import assert from "node:assert/strict";
import test from "node:test";
import {
    WIDGET_USAGE_EVENTS,
    ensureWidgetUsageState,
    normalizeWidgetUsageState,
    recordWidgetUsage,
    resetWidgetUsageState,
    widgetUsageRecord,
} from "./widget-usage-state.mjs";

test("usage events aggregate renders, active users and failures", () => {
    const state = {};
    const knownWidgetTypes = new Set(["alpha"]);
    const first = recordWidgetUsage({
        state,
        environment: "development",
        widgetType: "alpha",
        event: "render",
        userId: "alice",
        nowIso: "2026-12-26T10:00:00.000Z",
        knownWidgetTypes,
    });
    assert.equal(first.ok, true);
    const second = recordWidgetUsage({
        state,
        environment: "development",
        widgetType: "alpha",
        event: "render",
        userId: "alice",
        nowIso: "2026-12-26T11:00:00.000Z",
        knownWidgetTypes,
    });
    assert.deepEqual(second.usage, {
        renders: 2,
        activeUsers: 1,
        loadFailures: 0,
        lastUsedAt: "2026-12-26T11:00:00.000Z",
    });
    recordWidgetUsage({
        state,
        environment: "development",
        widgetType: "alpha",
        event: "load-failure",
        userId: "bob",
        nowIso: "2026-12-26T11:05:00.000Z",
        knownWidgetTypes,
    });
    const unknown = recordWidgetUsage({
        state,
        environment: "development",
        widgetType: "missing",
        event: "render",
        userId: "alice",
        nowIso: "2026-12-26T11:05:00.000Z",
        knownWidgetTypes,
    });
    assert.equal(unknown.status, 404);
});

test("normalizes widget usage state and drops invalid entries", () => {
    assert.deepEqual(normalizeWidgetUsageState(undefined), {
        record: { seeded: true, entries: {} },
        changed: true,
    });
    const normalized = normalizeWidgetUsageState({
        seeded: true,
        entries: {
            "development:alpha": {
                environment: "development",
                widgetType: "alpha",
                renders: 2,
                loadFailures: 1,
                activeUserIds: ["bob", "alice", "bob", "", 7],
                lastUsedAt: "2026-12-26T10:00:00.000Z",
                extra: true,
            },
            invalid: {
                environment: "",
                widgetType: "alpha",
                renders: 1,
                loadFailures: 0,
            },
            negative: {
                environment: "development",
                widgetType: "beta",
                renders: -1,
                loadFailures: 0,
            },
            nonInteger: {
                environment: "development",
                widgetType: "gamma",
                renders: 1.5,
                loadFailures: 0,
            },
        },
    });
    assert.equal(normalized.changed, true);
    assert.deepEqual(normalized.record, {
        seeded: true,
        entries: {
            "development:alpha": {
                environment: "development",
                widgetType: "alpha",
                renders: 2,
                loadFailures: 1,
                activeUserIds: ["alice", "bob"],
                lastUsedAt: "2026-12-26T10:00:00.000Z",
            },
        },
    });
    const withoutLastUsed = normalizeWidgetUsageState({
        seeded: true,
        entries: {
            "preview:alpha": {
                environment: "preview",
                widgetType: "alpha",
                renders: 0,
                loadFailures: 0,
                activeUserIds: "not-an-array",
            },
        },
    });
    assert.equal(withoutLastUsed.changed, false);
    assert.deepEqual(withoutLastUsed.record.entries["preview:alpha"], {
        environment: "preview",
        widgetType: "alpha",
        renders: 0,
        loadFailures: 0,
        activeUserIds: [],
    });
});

test("resets and reads usage records through state records", () => {
    const state = {};
    const initial = ensureWidgetUsageState(state);
    assert.deepEqual(initial, { seeded: true, entries: {} });
    assert.equal(state.widgetUsage, initial);
    state.widgetUsage = { seeded: false, entries: {} };
    assert.deepEqual(ensureWidgetUsageState(state), {
        seeded: true,
        entries: {},
    });
    const usageState = resetWidgetUsageState({
        widgetUsage: {
            seeded: true,
            entries: { "development:alpha": { renders: 1 } },
        },
    });
    assert.deepEqual(usageState.widgetUsage, { seeded: true, entries: {} });
    recordWidgetUsage({
        state: usageState,
        environment: "development",
        widgetType: "alpha",
        event: "render",
        userId: "alice",
        nowIso: "2026-12-26T10:00:00.000Z",
        knownWidgetTypes: new Set(["alpha"]),
    });
    assert.deepEqual(widgetUsageRecord(usageState, "development", "alpha"), {
        environment: "development",
        widgetType: "alpha",
        renders: 1,
        loadFailures: 0,
        activeUserIds: ["alice"],
        lastUsedAt: "2026-12-26T10:00:00.000Z",
    });
    assert.equal(widgetUsageRecord(usageState, "preview", "alpha"), undefined);
});

test("rejects invalid usage events and records load failures", () => {
    const state = {};
    const knownWidgetTypes = new Set(["alpha"]);
    const base = {
        state,
        environment: "development",
        widgetType: "alpha",
        event: "render",
        userId: "alice",
        nowIso: "2026-12-26T10:00:00.000Z",
        knownWidgetTypes,
    };
    assert.deepEqual(recordWidgetUsage({ ...base, environment: "" }), {
        ok: false,
        status: 400,
        error: "Usage environment is required.",
    });
    assert.deepEqual(recordWidgetUsage({ ...base, widgetType: "  " }), {
        ok: false,
        status: 400,
        error: "Widget type is required.",
    });
    assert.deepEqual(
        recordWidgetUsage({ ...base, knownWidgetTypes: new Set() }),
        { ok: false, status: 404, error: 'Unknown widget type "alpha".' },
    );
    assert.deepEqual(recordWidgetUsage({ ...base, event: "click" }), {
        ok: false,
        status: 400,
        error: "Usage event must be one of render, load-failure.",
    });
    assert.deepEqual(WIDGET_USAGE_EVENTS, ["render", "load-failure"]);
    const failure = recordWidgetUsage({
        ...base,
        event: "load-failure",
        userId: "bob",
    });
    assert.deepEqual(failure, {
        ok: true,
        usage: {
            renders: 0,
            activeUsers: 0,
            loadFailures: 1,
            lastUsedAt: null,
        },
    });
    const duplicateUser = recordWidgetUsage({
        ...base,
        nowIso: "2026-12-26T11:00:00.000Z",
    });
    recordWidgetUsage({
        ...base,
        nowIso: "2026-12-26T12:00:00.000Z",
    });
    assert.deepEqual(duplicateUser.usage, {
        renders: 1,
        activeUsers: 1,
        loadFailures: 1,
        lastUsedAt: "2026-12-26T11:00:00.000Z",
    });
    assert.equal(
        state.widgetUsage.entries["development:alpha"].activeUserIds.length,
        1,
    );
    assert.equal(state.widgetUsage.entries["development:alpha"].renders, 2);
    assert.equal(
        state.widgetUsage.entries["development:alpha"].lastUsedAt,
        "2026-12-26T12:00:00.000Z",
    );
});
