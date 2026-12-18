# showcase

Angular Module Federation host application that demonstrates the design system packages, token libraries, light and dark mode, density settings, and remotely loaded showcase widgets.
It loads widgets from `apps/widgets/<widget-name>` through `public/module-federation.manifest.json` and shared Angular and design system singletons.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm install
npx nx run showcase:local
```

`showcase:local` discovers every widget under `apps/widgets`, starts their dev servers behind one local widget server on port `4300`, starts showcase on port `4200`, and points showcase at the combined manifest.
Run `npx nx run local-widget-host:serve` to start only the combined widget server.

To run one widget remote directly instead:

```sh
npx nx run-many -t serve -p showcase widgets-stats
```

Serving `showcase` alone renders the design system shell, but the widget menu reports unavailable remotes and widget slots report load errors until widget remotes or the local widget host are served.
To serve the built host and a built remote:

```sh
npx nx run-many -t serve-static -p showcase widgets-stats
```

In a devcontainer, `.devcontainer/devcontainer.json` forwards ports `4200`, `4201`-`4209`, `4211`, and `4300`.
Rebuild or reopen the devcontainer, or add the ports in the editor Ports view, if the widget menu reports unavailable remotes.
