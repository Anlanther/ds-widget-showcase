# Design System Widget Showcase

Nx workspace for developing and publishing the design system, shared widget libraries, mock domain services, the `showcase` Angular Module Federation host, and capability-grouped widget remotes that compose across financial domains.
It is intended for developers working on the workspace packages.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.
Each app and library has its own `README.md` and `docs/` folder with package-specific documentation.

## Run

Quick commands to run app with basic widgets:

```sh
npm install
npm run serve:backend
npm run serve:gateway
npm run serve:widgets:core
npm run serve:showcase
```

Quick commands to run while in a devcontainer to see components:

```sh
npx nx run design-system:storybook --host 0.0.0.0
npx nx graph --file=tmp/graph.html
```
