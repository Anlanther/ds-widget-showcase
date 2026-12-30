# Serving Widgets

This reference lists every widget remote that can be served locally and the shortcut commands for starting the local stack and testing showcase and widget changes.
For gateway internals, see [local-widget-host.md](../../../tools/local-widget-host/docs/local-widget-host.md).
For the full workspace command reference, see [workspace-commands.md](../../../docs/workspace-commands.md).
For widget ownership and lifecycle records, see [domain-ownership.md](../../../configuration/docs/domain-ownership.md) and [widget-lifecycle.md](../../../configuration/docs/widget-lifecycle.md).

## Widget inventory

Every widget remote under `apps/widgets/<domain>/<widget-group>/<widget>` is discovered dynamically from the validated widget inventory.
The table is ordered by dev server port, matching the generated development manifest.

| Widget             | Type                 | Nx project                   | Domain                 | Project              | Capability group     | Container                    | Dev server port | Path under `apps/widgets/`                                   |
| ------------------ | -------------------- | ---------------------------- | ---------------------- | -------------------- | -------------------- | ---------------------------- | --------------- | ------------------------------------------------------------ |
| Receive Message    | `receive-message`    | `widgets-receive-message`    | `core`                 | `showcase-examples`  | `messaging`          | `widgets_receive_message`    | `4201`          | `core/messaging/receive-message`                             |
| Send Message       | `send-message`       | `widgets-send-message`       | `core`                 | `showcase-examples`  | `messaging`          | `widgets_send_message`       | `4202`          | `core/messaging/send-message`                                |
| Message Logger     | `message-logger`     | `widgets-message-logger`     | `core`                 | `showcase-examples`  | `messaging`          | `widgets_message_logger`     | `4203`          | `core/messaging/message-logger`                              |
| Showcase Console   | `showcase-console`   | `widgets-showcase-console`   | `core`                 | `showcase-examples`  | `diagnostics`        | `widgets_showcase_console`   | `4204`          | `core/diagnostics/showcase-console`                          |
| Core Grid          | `core-grid`          | `widgets-core-grid`          | `core`                 | `showcase-examples`  | `data-display`       | `widgets_core_grid`          | `4205`          | `core/data-display/core-grid`                                |
| Core Filter        | `core-filter`        | `widgets-core-filter`        | `core`                 | `showcase-examples`  | `data-discovery`     | `widgets_core_filter`        | `4206`          | `core/data-discovery/core-filter`                            |
| Core Chat          | `core-chat`          | `widgets-core-chat`          | `core`                 | `showcase-examples`  | `collaboration`      | `widgets_core_chat`          | `4207`          | `core/collaboration/core-chat`                               |
| Core Chart         | `core-chart`         | `widgets-core-chart`         | `core`                 | `showcase-examples`  | `data-display`       | `widgets_core_chart`         | `4208`          | `core/data-display/core-chart`                               |
| Security Search    | `security-search`    | `widgets-security-search`    | `investment-research`  | `issuer-research`    | `issuer-research`    | `widgets_security_search`    | `4209`          | `investment-research/issuer-research/security-search`        |
| Credit Ratings     | `credit-ratings`     | `widgets-credit-ratings`     | `investment-research`  | `issuer-research`    | `issuer-research`    | `widgets_credit_ratings`     | `4210`          | `investment-research/issuer-research/credit-ratings`         |
| Portfolio Exposure | `portfolio-exposure` | `widgets-portfolio-exposure` | `portfolio-management` | `portfolio-exposure` | `portfolio-analysis` | `widgets_portfolio_exposure` | `4211`          | `portfolio-management/portfolio-analysis/portfolio-exposure` |
| Order Blotter      | `order-blotter`      | `widgets-order-blotter`      | `trading-execution`    | `order-execution`    | `order-management`   | `widgets_order_blotter`      | `4212`          | `trading-execution/order-management/order-blotter`           |
| Core Doc Viewer    | `core-doc-viewer`    | `widgets-core-doc-viewer`    | `core`                 | `showcase-examples`  | `data-display`       | `widgets_core_doc_viewer`    | `4213`          | `core/data-display/core-doc-viewer`                          |

## How local serving works

Four processes participate in local development:

- The local backend on port `4400` serves the shared catalog, compositions, releases and per-user state, and handles sign-in.
- The local widget gateway on port `4300` serves `/module-federation.manifest.json`, `/widget-inventory.json`, gateway summaries at `/`, immutable release assets under `/releases/...`, and widget requests under `/widgets/<container>/...`.
- Selected widget dev servers listen on their assigned ports from the `4201` to `4299` range and are reached through the gateway.
- Showcase on port `4200` proxies `/api` to the backend and the manifest to the gateway when started with `npm run serve:showcase`.

```mermaid
flowchart LR
    Browser["Browser at http://localhost:4200"] --> Showcase["Showcase host :4200"]
    Showcase -->|"/api proxy"| Backend["Local backend :4400"]
    Showcase -->|"manifest and widget requests"| Gateway["Local widget gateway :4300"]
    Gateway -->|"/widgets/<container>/..."| Widgets["Selected widget dev servers :4201-4299"]
```

Only ports `4200`, `4300`, `4400`, `4500` and `4600` are browser-facing and forwarded by `.devcontainer/devcontainer.json`.
Widget dev server ports stay internal to the devcontainer and are reached through the gateway on `4300`.

## Start the local stack

Run each command in its own terminal:

```sh
npm run serve:backend
npm run serve:gateway
npm run serve:widgets -- --projects=issuer-research
npm run serve:showcase
```

Open `http://localhost:4200`.
The gateway manifest includes only widgets whose dev server port is reachable, so reload showcase after starting or stopping widget dev servers.

Stop the backend, gateway, showcase and all widget dev servers with:

```sh
npm run stop:local
```

## Shortcut commands

| Goal                                    | Command                                                           |
| --------------------------------------- | ----------------------------------------------------------------- |
| Start the local backend on port `4400`  | `npm run serve:backend`                                           |
| Start the widget gateway on port `4300` | `npm run serve:gateway`                                           |
| Start showcase on port `4200`           | `npm run serve:showcase`                                          |
| Start every discovered widget           | `npm run serve:widgets`                                           |
| Start one or more widgets               | `npm run serve:widgets -- --widgets=send-message,receive-message` |
| Start widgets by owning project         | `npm run serve:widgets -- --projects=issuer-research`             |
| Start widgets by domain                 | `npm run serve:widgets -- --domains=investment-research`          |
| Start the core domain                   | `npm run serve:widgets:core`                                      |
| Start the investment research domain    | `npm run serve:widgets:investment-research`                       |
| Start the portfolio management domain   | `npm run serve:widgets:portfolio-management`                      |
| Start the trading execution domain      | `npm run serve:widgets:trading-execution`                         |
| Start the `showcase-examples` project   | `npm run serve:widgets:showcase-examples`                         |
| Start the `issuer-research` project     | `npm run serve:widgets:issuer-research`                           |
| Start the `portfolio-exposure` project  | `npm run serve:widgets:portfolio-exposure`                        |
| Start the `order-execution` project     | `npm run serve:widgets:order-execution`                           |
| Stop all local servers                  | `npm run stop:local`                                              |

Selectors for `--widgets` accept comma-separated widget directory names, nested relative paths such as `core/messaging/send-message`, Nx project names, federation container names or widget types.
Selectors for `--projects` and `--domains` accept registered project and domain IDs.
`all` or `*` selects every widget for any selector type.
The environment variables `LOCAL_WIDGETS`, `LOCAL_PROJECTS` and `LOCAL_DOMAINS` provide the same selections without command flags.

Start a single widget standalone preview through the gateway at `http://localhost:4300/widgets/<container>/`, for example `http://localhost:4300/widgets/widgets_send_message/`.
Gateway discovery and availability information is available at `http://localhost:4300/` and `http://localhost:4300/widget-inventory.json`.

## Local testing shortcuts

The best default for automated testing is to let Playwright start and reuse the local stack through `npm run test:visual`, and to use `npm run stop:local` first whenever backend code, seeds, compositions, release fixtures or widget inventory changed.

| Goal                               | Command                                                                                                                      |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Run the full visual and root suite | `npm run test:visual`                                                                                                        |
| Update changed visual snapshots    | `npm run test:visual:update`                                                                                                 |
| Test research widgets and interop  | `npm run test:visual -- tests/compositions/research-workspace.spec.ts tests/interop/interop.spec.ts`                         |
| Test trading execution widgets     | `npm run test:visual -- tests/examples/trading-execution.spec.ts`                                                            |
| Test core grid, chart and state    | `npm run test:visual -- tests/widgets/core-grid.spec.ts tests/widgets/core-chart.spec.ts tests/widgets/widget-state.spec.ts` |
| Test the showcase shell and apps   | `npm run test:visual -- tests/shell/workbench-layout.spec.ts tests/catalog/app-catalog.spec.ts`                              |
| Test mobile layouts                | `npm run test:visual -- tests/shell/mobile.spec.ts`                                                                          |
| Run widget-local end-to-end tests  | `npx nx run widgets-core-grid:e2e`                                                                                           |
| Test versioned release loading     | `npm run test:release`                                                                                                       |
| Validate ports, projects and docs  | `npx nx run ports:check && npx nx run projects:check && npm run docs:check`                                                  |

When iterating manually on one widget or domain, use the four-terminal flow with the matching shortcut script, for example `npm run serve:widgets:investment-research`.
When verifying browser behavior deterministically, prefer a targeted `npm run test:visual -- <spec>` run over a full suite.

## Keep the inventory in sync

The gateway and `serve-widgets` re-discover widgets on startup or on manifest requests, but the generated development manifest and port validation are static checks.
After adding, moving or removing a widget remote, run:

```sh
npx nx run local-widget-host:sync-manifest
npx nx run ports:check
npx nx run projects:check
```

See [widget-onboarding.md](../../../configuration/docs/widget-onboarding.md) for the complete onboarding sequence.
