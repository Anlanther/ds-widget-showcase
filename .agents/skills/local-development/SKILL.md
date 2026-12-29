---
name: local-development
description: Starts and verifies the local showcase development stack by inspecting the user prompt, branch or working-tree edits, and seeded app compositions to choose the right widget projects or domains, then launching the local backend, widget gateway, selected widget dev servers, and showcase. Also recommends local testing commands and step-by-step instructions when asked how to test a widget, app, or showcase change locally. Covers reusing or stopping existing servers, readiness checks, log locations, reporting local URLs, and choosing between manual serving, targeted Playwright specs, widget e2e tests, release tests, and validation checks. Use when asked to run showcase locally, start the backend, gateway, or widget dev servers, preview widget or app changes, serve widgets by project or domain, bring up a local environment for the current branch, or answer how to test something locally.
---

# Local Development

This skill owns starting, selecting, and verifying the local showcase stack.
Its guiding principle is to start only the services needed for the prompt and current edits, reuse healthy servers, and report exactly what is running.

Every path is relative to the project root.
Read `.devcontainer/devcontainer.json` before starting any server command and confirm the browser-facing ports are forwarded.
Read `apps/widgets/docs/serving-widgets.md` when you need the widget inventory, container names, dev server ports, or the full shortcut reference.
Use `widget-manager` for widget code changes, `doc-manager` for documentation changes, `release-manager` for workflow dispatch, deployment or release actions and release questions, and `docs/testing.md` for Playwright suite details.
This skill starts and verifies services or recommends local testing commands; it does not edit application code or configuration.

## 1. Decide whether to advise or run

If the user asks how to test something locally, which command to run, or for step-by-step local testing instructions, answer with suggested commands and ordered steps without starting services, unless the user also asks you to run them.
Read `apps/widgets/docs/serving-widgets.md` and `docs/testing.md` for the current command reference, and verify that any named script or spec file exists before recommending it.
Use the selection rules in Step 2 to narrow the recommendation to the affected widgets, projects, domains, apps, or specs.
The recommendation should state, in order:

1. Whether interactive local serving or automated Playwright testing fits the user's goal, and why.
2. The exact commands to run, including the widget selector for `npm run serve:widgets -- ...` when interactive serving is suggested.
3. The cleanup command `npm run stop:local`, where needed, and when to run it before Playwright when backend code, seeds, compositions, release fixtures, or widget inventory changed.
4. The targeted verification commands, such as `npm run test:visual -- <spec>`, `npx nx run widgets-<name>:e2e`, `npm run test:release`, `npx nx run design-system:build-storybook`, `npm run test:deploy-storybook`, `npx nx run ports:check`, `npx nx run projects:check`, and `npm run docs:check`.
5. The specific URL to open or the specific behavior, widget, or test to check.

When the change is Storybook config, docs, or widget stories, recommend `npx nx run design-system:storybook` for interactive preview on port `4500`, then `npx nx run design-system:build-storybook` and `npm run test:deploy-storybook` for the static catalog check.
When the user also asks to start the environment, continue with the remaining steps after giving the brief recommendation.

## 2. Determine the target widgets

Combine the explicit request with the current edits.

1. Inspect the working tree and branch changes:

    ```sh
    git --no-optional-locks status --short
    git --no-pager diff --name-only HEAD
    git --no-pager diff --name-only origin/main...HEAD
    ```

    If `origin/main` is unavailable, compare against the repository base branch instead.
    Use explicit file paths when the user names specific widgets, domains, projects, or apps.

2. Map changed paths to widgets:

    | Changed input                                                                                                                          | Selection                                                                                                             |
    | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
    | `apps/widgets/<domain>/<widget-group>/<widget>/...`                                                                                    | `--widgets=<widget>` for one or two widgets, otherwise `--domains=<domain>`                                           |
    | `libs/widget-kit/<family>/...`                                                                                                         | Projects listed in `supportedConsumers` for the matching `sharedPackages` entry in `configuration/projects/*.json`    |
    | `libs/design-system/...`, `libs/interop`, `libs/shared-state`, `libs/widget-frame`, `apps/showcase/...`, `tools/local-widget-host/...` | Start all widgets with `npm run serve:widgets`                                                                        |
    | `libs/*-service/...`                                                                                                                   | Find direct consumers with `rg "@<service-package>" apps libs`; select the consuming widgets or projects              |
    | `tools/local-backend/...`, `configuration/apps/...`, `configuration/releases/...`                                                      | Restart the backend and select widgets used by the affected app composition, or all widgets when the scope is unclear |

3. If the prompt names an app or workspace, find its record under `configuration/apps/<workflow-id>/`.
   Read the unique `widgetTypes` from `workspaces[].widgetTypes` in the composition record and pass them as `--widgets=<type,...>`.
   If the prompt names a widget, widget type, Nx project, project ID, or domain ID, use it directly as the selector.
   If neither the prompt nor the diff identifies a target, ask the user which widget, project, or domain to serve unless they asked for everything.
   Prefer the narrowest valid selection; start all widgets only for shared-runtime changes or an explicit everything request.

## 3. Check existing servers

1. Check whether the fixed services are already healthy:

    ```sh
    curl -fsS http://localhost:4400/api/health
    curl -fsS http://localhost:4300/widget-inventory.json
    curl -fsS http://localhost:4200/
    ```

2. Reuse healthy backend, gateway, and showcase processes when they match the requested work.
   Reuse widget dev servers that are already available in the gateway inventory.
   If a required port is occupied but unhealthy or stale, inspect the listener with `lsof -nP -iTCP:<port> -sTCP:LISTEN` before stopping anything.

3. Run `npm run stop:local` only when the user asks for a fresh start, backend code, seeds, compositions, release fixtures, or widget inventory changed, or stale processes block readiness.
   Mention that command stopped all local showcase services when you use it.

## 4. Start the missing services

Start services in dependency order: backend, gateway, selected widgets, then showcase.
Never block the agent on a long-running foreground server command.
Use background terminal support when available; otherwise redirect output and detach each process:

```sh
mkdir -p tmp/local-development
NX_TUI=false nohup npm run serve:backend > tmp/local-development/backend.log 2>&1 < /dev/null &
NX_TUI=false nohup npm run serve:gateway > tmp/local-development/gateway.log 2>&1 < /dev/null &
NX_TUI=false nohup npm run serve:widgets -- --widgets=security-search,credit-ratings > tmp/local-development/widgets.log 2>&1 < /dev/null &
NX_TUI=false nohup npm run serve:showcase > tmp/local-development/showcase.log 2>&1 < /dev/null &
```

Add `NX_DAEMON=false` to the commands when the Nx daemon cannot create sockets.
Replace the widget selector with the selection from Step 2, for example `--projects=issuer-research`, `--domains=investment-research`, or the `npm run serve:widgets:<domain-or-project>` shortcut when it exists.
The gateway serves only widgets whose dev server is reachable, so start widget dev servers before or alongside showcase.

### Zed tasks

`.zed/tasks.json` mirrors these commands as one-task-per-service Zed tasks: `serve:backend`, `serve:gateway`, `serve:widgets:core`, `serve:showcase`, `serve:storybook`, and `stop:local`.
Keep the task commands identical to the `package.json` scripts and update `.zed/tasks.json` whenever this section changes.
Do not append `--host 0.0.0.0` to `serve:showcase` or `serve:widgets*`: the showcase and widget rspack configs already bind `0.0.0.0`, and the flag is dropped by the nested Nx command anyway.
Each widget dev server is a rspack process using roughly 350 MB, so a full `npm run serve:widgets` can exhaust the devcontainer memory (about 10 GB) and get showcase killed with exit code 137 / `Killed`. Keep the widget selection narrow, and use the `stop:local` task or `npm run stop:local` before starting a different, heavier selection.

## 5. Verify readiness

Poll the health endpoints until they succeed or the relevant log shows a startup failure:

```sh
curl -fsS http://localhost:4400/api/health
curl -fsS http://localhost:4300/widget-inventory.json
curl -fsS http://localhost:4200/
```

Inspect the gateway inventory response and confirm each selected widget has `"available": true` and the expected `widgetType` and `container`.
If a service does not become ready, read the tail of its log in `tmp/local-development/<service>.log`, report the failure, and include the command that failed.
A selected widget that stays unavailable usually means its dev server failed to start or its port conflicts with another process.

## 6. Report

Report:

- Local URLs for showcase (`http://localhost:4200`), gateway (`http://localhost:4300`), backend (`http://localhost:4400`), and any standalone widget previews at `http://localhost:4300/widgets/<container>/`.
- Selected widgets, projects, or domains and why they were chosen from the prompt or diff.
- Which services were reused, started, or stopped.
- Log file paths under `tmp/local-development/`.
- The stop command `npm run stop:local`.
- Any suggested targeted validation command, such as `npm run test:visual -- <spec>` or the relevant widget e2e target.

## Validation checklist

- If the user asked for guidance only, no services were started and every suggested script and spec path exists.
- Recommended commands match `package.json` scripts, `apps/widgets/docs/serving-widgets.md`, and `.zed/tasks.json`.
- Browser-facing ports match `.devcontainer/devcontainer.json`.
- Backend health, gateway inventory, and showcase root respond successfully.
- Every selected widget is reachable through the gateway or its failure is explained.
- No continuous foreground server command was left running.
- The report states what is running and how to stop it.
