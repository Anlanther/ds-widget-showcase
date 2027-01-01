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

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `ShowcaseConsole` with `WidgetStoryHost` from `@workspace/storybook`.
[showcase-console.mocks.ts](../storybook/showcase-console.mocks.ts) owns Showcase Console story args, frame presets, and the `showcase-console.host.onAction` Actions spy.
[showcase-console.stories.ts](../storybook/showcase-console.stories.ts) surfaces the widget under `Widgets/Core/Diagnostics/Showcase Console` with global autodocs, a `ResizableWidgetFrame` story, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, and `MobileViewport` stories.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so the disconnected warning banner, disabled controls, and stacked sections can be inspected at different frame sizes.
Host intents emitted by the widget content appear in Storybook's Actions panel through the mock `onAction` spy.
Stories import the widget directly and need no backend or Module Federation runtime; root services run in memory, so the console shows its disconnected preview state because no showcase host handler is connected.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for the shared catalog, docs addon, and validation conventions.

## Tests

Widget-local standalone preview coverage lives in [showcase-console.spec.ts](../tests/showcase-console.spec.ts) and runs with `npx nx run widgets-showcase-console:e2e`.
Showcase E2E coverage for host commands, app and workspace navigation, and notifications lives in [tests/showcase-console.spec.ts](../../../../../../tests/widgets/showcase-console.spec.ts).
