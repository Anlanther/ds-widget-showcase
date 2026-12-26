# Design System Widget Showcase

Nx workspace for developing and publishing the design system, shared widget libraries, mock domain services, the `showcase` Angular Module Federation host, and capability-grouped widget remotes that compose across financial domains.
It is intended for developers working on the workspace packages.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.
Each app and library has its own `README.md` and `docs/` folder with package-specific documentation.

## Run

```sh
npm install
npx nx build design-system-tokens
npx nx build design-system-styles
npx nx build design-system-icons
npx nx build design-system
npx nx build date-service
npx nx build showcase
npx nx run local-backend:serve
npx nx run-many -t serve -p showcase widgets-send-message
```

```sh
npx nx run design-system:storybook --host 0.0.0.0
npx nx serve showcase --host 0.0.0.0
npx nx graph --file=tmp/graph.html
```
