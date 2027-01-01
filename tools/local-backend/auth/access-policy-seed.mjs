/** Returns the seeded default policy state, with no restrictions until roles and personas are added. */
export function createSeedAccessPolicyState() {
    return {
        schemaVersion: 1,
        seeded: true,
        revision: 1,
        policies: [],
    };
}
