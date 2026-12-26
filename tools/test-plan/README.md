# test-plan

Registry-driven E2E selection tooling.
It derives the suite catalog from project records and ownership tags, resolves changed paths to suites and widget-local e2e targets, and prints or runs the resulting plan.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm run test:e2e:plan
npm run test:e2e:affected
npx nx run test-plan:test
```
