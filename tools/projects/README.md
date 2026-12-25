# projects

Workspace project registry, ownership, widget inventory, shared composition, launch gate and pilot measurement validation tooling.
It validates project records, CODEOWNERS, widget metadata capabilities and compatibility fields, shared package maintainer records, app seeds, composition fixtures, launch gates and pilot measurements through `npx nx run projects:check`.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npx nx run projects:check
npx nx run projects:sync-codeowners
npx nx run projects:test
```
