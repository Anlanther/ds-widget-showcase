import assert from "node:assert/strict";
import test from "node:test";
import { searchCatalogue } from "./composition-search.mjs";
import { createContext, session } from "./composition-test-helpers.mjs";

test("catalogue search filters by session access, query, ownership and capabilities", () => {
  const context = createContext();
  const snapshot = context.state.catalogues.snapshots.development;

  const viewer = session("viewer", [], ["showcase-viewers"]);
  const viewerResults = searchCatalogue({
    snapshot,
    apps: context.state.catalog.apps,
    session: viewer,
    registry: context.registry,
    query: { q: "" },
  });
  const viewerTypes = viewerResults.entries.map((entry) => entry.widgetType);
  assert.ok(viewerTypes.includes("security-search"));
  assert.equal(viewerTypes.includes("credit-ratings"), false);
  assert.equal(viewerTypes.includes("portfolio-exposure"), false);
  assert.ok(
    viewerResults.entries.every(
      (entry) => typeof entry.available === "boolean",
    ),
  );

  const analyst = session(
    "analyst",
    ["team-workflow-automation"],
    ["showcase-members", "analytics"],
  );
  const all = searchCatalogue({
    snapshot,
    apps: context.state.catalog.apps,
    session: analyst,
    registry: context.registry,
    query: { q: "research" },
  });
  const allTypes = all.entries.map((entry) => entry.widgetType);
  assert.ok(allTypes.includes("security-search"));
  assert.ok(allTypes.includes("credit-ratings"));

  const publisher = searchCatalogue({
    snapshot,
    apps: context.state.catalog.apps,
    session: analyst,
    registry: context.registry,
    query: { publishes: "research.instrument-selected.v1" },
  });
  assert.deepEqual(
    publisher.entries.map((entry) => entry.widgetType),
    ["security-search"],
  );

  const domain = searchCatalogue({
    snapshot,
    apps: context.state.catalog.apps,
    session: analyst,
    registry: context.registry,
    query: { domainId: "investment-research" },
  });
  assert.deepEqual(domain.entries.map((entry) => entry.widgetType).sort(), [
    "credit-ratings",
    "security-search",
  ]);

  const disabledSnapshot = structuredClone(snapshot);
  const chart = disabledSnapshot.entries.find(
    (entry) => entry.widgetType === "core-chart",
  );
  chart.disabled = true;
  chart.disabledReason = "Maintenance";
  const available = searchCatalogue({
    snapshot: disabledSnapshot,
    apps: context.state.catalog.apps,
    session: analyst,
    registry: context.registry,
    query: { available: "true" },
  });
  assert.equal(
    available.entries.some((entry) => entry.widgetType === "core-chart"),
    false,
  );
});
