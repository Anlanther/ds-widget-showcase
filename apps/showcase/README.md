# showcase

Angular Module Federation host application that demonstrates the design system packages, token libraries, light and dark mode, density settings, and remotely loaded showcase widgets.
It loads widgets from `apps/widgets/<widget-name>` through `public/module-federation.manifest.json` and shared Angular and design system singletons.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm install
npx nx run-many -t serve -p showcase widgets-stats-widget
```

Serving `showcase` alone renders the design system shell, but widget slots report load errors until their remotes are served.
To serve the built host and a built remote:

```sh
npx nx run-many -t serve-static -p showcase widgets-stats-widget
```
