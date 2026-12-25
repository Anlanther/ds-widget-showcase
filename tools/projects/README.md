# projects

Workspace project registry, ownership, widget inventory and shared composition validation tooling.
It validates project records, CODEOWNERS, widget metadata capabilities and compatibility fields, shared package maintainer records, app seeds and composition fixtures through `npx nx run projects:check`.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npx nx run projects:check
npx nx run projects:sync-codeowners
npx nx run projects:test
```
