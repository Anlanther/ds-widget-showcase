# Showcase Console Widget

`showcase-console` is a demo widget remote that exposes every available showcase host command in one interface.
It is an independent Module Federation remote under `apps/widgets/core/diagnostics/showcase-console` that exposes `./Widget` and `./Metadata`.
Any widget can use the same capabilities by injecting `HostCommandService` from `@interop/interop`, without depending on this widget.

## Behavior

- Declares the single content `host` input typed as `WidgetHostInputs`, including `appId`, `widgetId`, `workspaceId`, `onAction`, and optional `readOnly`; content renders inside `app-widget-content` and the host owns the frame.
- Injects `HostCommandService` and exposes its `connected`, `apps`, and `navigationLocked` signals.
- Injects `HostAccessAdminService` for the Workspace access section; the section lists unfiltered admin app/workspace targets, shows the current workspace policy, and saves visible, read-only, locked, or hidden rules for selected roles and groups with a reason.
- The seeded policy state has no restrictions, so the current `workspace-admin` persona can see, place, and use the console; future policies can target the app, workspace, or global widget.
- Composes four section components under `src/app/components/`: `ConsoleNavigate` keeps app and workspace selection, `ConsoleNavigationLock` renders the lock toggle, `ConsoleAccess` keeps the workspace access form, and `ConsoleNotifications` keeps notification drafts; each section reports its command result to the parent, which owns the shared inline status banner.
- Navigate section lists host app targets and their workspaces, then runs `HostCommandType.AppOpen` (`app.open`) with the selected workspace.
- Navigation lock section mirrors `navigationLocked` with `ds-toggle` and runs `HostCommandType.NavigationSetLocked` (`navigation.setLocked`).
- Notifications section collects an optional title, required message, variant, and surface (`Bell and snackbar`, `Bell only`, or `Snackbar only`), then runs `HostCommandType.NotificationShow` (`notification.show`).
- Displays inline status banners for success and failure results, including navigation lock rejections and access policy save errors.
- Shows a disconnected warning banner and disables controls when no showcase host is connected, such as in the standalone remote preview.

## Placement

The shared app catalog seeds `core-dashboard` with a `widget-showcase-interactions` workspace that places `showcase-console` beside `send-message`, `receive-message`, and `message-logger`.

The admin persona opens apps from the Apps directory, and future restricted personas will omit hidden apps and widgets from their session catalog.

## Related code

- [showcase-console.ts](../src/app/showcase-console.ts) and [showcase-console.html](../src/app/showcase-console.html) - parent widget shell, host contract, disconnected warning, shared status banner, and section composition.
- [console-navigate.ts](../src/app/components/console-navigate/console-navigate.ts), [console-navigation-lock.ts](../src/app/components/console-navigation-lock/console-navigation-lock.ts), [console-access.ts](../src/app/components/console-access/console-access.ts), and [console-notifications.ts](../src/app/components/console-notifications/console-notifications.ts) with their `.html` and `.scss` files - section controls, local state, and host command execution.
- [_console-section.scss](../src/app/components/_console-section.scss) - shared section surface, spacing, and title mixins.
- [showcase-console.utils.ts](../src/app/utils/showcase-console.utils.ts) - command status mapping, workspace policy lookup and labelling, and access policy building.
- [showcase-console.constants.ts](../src/app/constants/showcase-console.constants.ts) - notification and access option values and variant guard.
- [showcase-console.model.ts](../src/app/models/showcase-console.model.ts) - console status, access level type, and notification surface and access level guards.
- [showcase-console.metadata.ts](../src/app/constants/showcase-console.metadata.ts) - widget catalog metadata.
- [host-commands.md](../../../../../showcase/docs/host-commands.md) - host command behaviour, navigation lock, notifications, and admin access editing.
- [host-commands.md](../../../../../../libs/interop/docs/host-commands.md) - shared host command contract.

## Features

- Composes navigate, navigation lock, workspace access, and notification sections in one console.
- Navigate section lists host app targets and workspaces and executes `HostCommandType.AppOpen`.
- Navigation lock toggles `HostCommandType.NavigationSetLocked` and mirrors the host `navigationLocked` signal.
- Workspace access edits persisted host access policies with loading, error, and retry states.
- Notifications send `HostCommandType.NotificationShow` with title, message, variant, and surface.
- Shared inline status banners report success and failure results, and a warning banner shows when no host is connected.

## Design system components

| Package                | Class            | Selector           |
| ---------------------- | ---------------- | ------------------ |
| `@design-system/ui`    | `DsBanner`       | `ds-banner`        |
| `@design-system/ui`    | `DsBannerAction` | `[dsBannerAction]` |
| `@design-system/ui`    | `DsButton`       | `ds-button`        |
| `@design-system/ui`    | `DsEmptyState`   | `ds-empty-state`   |
| `@design-system/forms` | `DsInput`        | `ds-input`         |
| `@design-system/forms` | `DsSelect`       | `ds-select`        |
| `@design-system/forms` | `DsToggle`       | `ds-toggle`        |

## Custom components

| Component                | Path                                                                    | Purpose                                                                                |
| ------------------------ | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `ShowcaseConsole`        | `src/app/showcase-console.ts`                                           | Widget shell with disconnected warning, shared status banner, and section composition. |
| `ConsoleNavigate`        | `src/app/components/console-navigate/console-navigate.ts`               | App and workspace selection section executing app open commands.                       |
| `ConsoleNavigationLock`  | `src/app/components/console-navigation-lock/console-navigation-lock.ts` | Navigation lock toggle section.                                                        |
| `ConsoleAccess`          | `src/app/components/console-access/console-access.ts`                   | Workspace access form with loading state, policy lookup, retry, and save action.       |
| `ConsoleNotifications`   | `src/app/components/console-notifications/console-notifications.ts`     | Notification draft section executing notification commands.                            |
| `showcase-console.utils` | `src/app/utils/showcase-console.utils.ts`                               | Command status mapping, policy lookup and labeling, and access policy building.        |
| `WidgetContent`          | `libs/widget-frame/src/lib/widget-frame/widget-content.ts`              | Host frame content container.                                                          |

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `ShowcaseConsole` with `WidgetStoryHost` from `@workspace/storybook`.
[storybook/docs](../storybook/docs/index.ts) splits the widget documentation content into section files composed by `index.ts` with `buildWidgetStoryDocs` from `@workspace/storybook`.
[storybook/mocks](../storybook/mocks/index.ts) splits story args, presets, fixture host command and host access handlers, deferred and failing providers, the open-app play helper, and the Actions spies into concept files re-exported through `index.ts`.
[showcase-console.stories.ts](../storybook/showcase-console.stories.ts) surfaces the widget under `Widgets/Core/Diagnostics/Showcase Console` with global autodocs, a `ResizableWidgetFrame` story, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, `MobileViewport`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, `ContentError`, and `ActionError` stories.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so the disconnected warning banner, disabled controls, and stacked sections can be inspected at different frame sizes.
Host intents emitted by the widget content appear in Storybook's Actions panel through the mock `onAction` spy.
Stories import the widget directly and need no backend or Module Federation runtime; root services run in memory, so the console shows its disconnected preview state because no showcase host handler is connected.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for the shared catalog, docs addon, and validation conventions.

## Tests

Widget-local standalone preview coverage lives in [showcase-console.spec.ts](../tests/showcase-console.spec.ts) and runs with `npx nx run widgets-showcase-console:e2e`.
Showcase E2E coverage for host commands, app and workspace navigation, and notifications lives in [tests/showcase-console.spec.ts](../../../../../../tests/widgets/showcase-console.spec.ts).
