import assert from "node:assert/strict";
import test from "node:test";
import {
    readDomainGroupRegistry,
    validateDomainGroupRecord,
} from "../domain-groups.mjs";

test("workspace domain group records are valid and unique", () => {
    const { groupsByDomain, records, errors } = readDomainGroupRegistry();
    assert.deepEqual(errors, []);
    assert.equal(records.size, 4);
    assert.deepEqual(Array.from(groupsByDomain.get("core").keys()).sort(), [
        "collaboration",
        "data-discovery",
        "data-display",
        "diagnostics",
        "messaging",
    ]);
});

test("domain group validation rejects duplicate group IDs", () => {
    const errors = validateDomainGroupRecord(
        {
            schemaVersion: 1,
            domainId: "core",
            widgetGroups: [
                { id: "examples", name: "Examples", description: "Examples." },
                {
                    id: "examples",
                    name: "More examples",
                    description: "Duplicates.",
                },
            ],
        },
        "core.json",
    );
    assert.ok(
        errors.some((error) =>
            error.includes('Duplicate widget group "examples"'),
        ),
    );
});
