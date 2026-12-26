# showcase

Angular Module Federation host application that demonstrates the design system packages, token libraries, light and dark mode, density settings, and remotely loaded showcase widgets.
It loads widgets from grouped `apps/widgets/<domain>/<widget-group>/<widget-name>` remotes through its runtime manifest and shared Angular and design system singletons, and it reads the shared app and workspace catalog plus per-user state from the local backend.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm install
```

Start the local backend, local widget gateway, showcase, and selected widget dev servers in separate terminals:

```sh
npx nx run local-backend:serve
npx nx run local-widget-host:serve
npx nx run showcase:local
npx nx run local-widget-host:serve-widgets --widgets=send-message,receive-message,core-grid,core-chart,message-logger,showcase-console,core-filter,core-chat
```

`local-backend` stores OAuth sessions, the shared app and workspace catalog, and per-user state in `tmp/local-backend/state.json` and serves `/api` on port `4400`.
`showcase:local` starts only showcase on port `4200`, proxies `/api` to the local backend, and points its manifest proxy at the local widget gateway on port `4300`.
`local-widget-host:serve-widgets` starts only the selected widget dev servers; omit the selector to start all of them.
The checked-in `public/module-federation.manifest.json` is generated from the widget inventory with `npx nx run local-widget-host:sync-manifest`; do not edit it by hand.
Reload the showcase page after starting or stopping widget dev servers so it fetches the updated manifest.

To run the host and one widget remote directly instead:

```sh
npx nx run-many -t serve -p showcase widgets-send-message
```

The local backend is required for sign-in and persisted state; `nx serve showcase` proxies `/api` to `http://localhost:4400` by default.
Serving `showcase` alone renders the design system shell, but the widget menu reports unavailable remotes and widget slots report load errors until widget remotes or the local widget gateway are served.
To serve the built host and a built remote:

```sh
npx nx run-many -t serve-static -p showcase widgets-send-message
```

In a devcontainer, `.devcontainer/devcontainer.json` forwards only the fixed workspace ports `4200`, `4300`, `4400`, `4500`, and `4600`.
Widget dev server ports stay inside the container and are reached through the local widget gateway on `4300`, so adding widget remotes does not require editing `forwardPorts`; run `npx nx run ports:check` to verify the port assignments.
Rebuild or reopen the devcontainer, or add the ports in the editor Ports view, if the widget menu reports unavailable remotes or API calls fail.
