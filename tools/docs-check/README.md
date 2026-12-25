# docs

Workspace documentation integrity tools for docs index hierarchies, group and package indexes, local Markdown links, ADR routing, package README pointers, project docs coverage and Markdown dash style.
It validates repository documentation without network access or remote rendering.
The Nx project name is `docs`; its source path is `tools/docs-check` to leave `tools/docs/index.md` available as the tooling group docs hub.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm run docs:check
npx nx run docs:check
npx nx run docs:test
```
