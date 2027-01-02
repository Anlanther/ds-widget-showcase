# Widget Frame

`@widget-frame/widget-frame` provides the host-owned widget presentation shell and content layout primitives used by showcase.
It is not part of `@design-system/*` because it encodes workbench chrome such as window controls, placement controls, metadata badges, and widget content layout; see [ADR 0004](../../../docs/adr/0004-shared-widget-libraries-and-toolkits.md).
Widget remotes do not render `app-widget-frame`; the host wraps remote content in the frame for workspace placements, widget dialogs, and standalone previews.

## Public API

`src/index.ts` re-exports:

- `WidgetFrame` (`app-widget-frame`)
- `WidgetContent` (`app-widget-content`)
- `WidgetContentHeader` (`[widgetContentHeader]`)
- `WidgetContentFooter` (`[widgetContentFooter]`)
- `WidgetHeaderSlotService`, `WidgetHeaderSlotKey`, `widgetHeaderSlotKey()`
- `WidgetPreviewShell` (`app-widget-preview-shell`)

### `WidgetFrame`

`WidgetFrame` is host-owned presentation chrome with three variants:

- `workspace`: placement chrome with a Gridster drag handle, metadata badge, size readout, edit/remove actions, maximize/restore, and collapse toggle.
- `window`: dialog window chrome with a move handle, maximize/restore, and close controls.
- `preview`: standalone remote preview chrome without placement management controls.

| Kind   | Name                               | Type                                | Notes                                                                                                                                                       |
| ------ | ---------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Input  | `variant`                          | `workspace \| window \| preview`    | Default `workspace`; controls which chrome and actions render.                                                                                              |
| Input  | `title`                            | `string` (required)                 | Heading and accessible name for frame actions.                                                                                                              |
| Input  | `subtitle`                         | `string \| undefined`               | Heading tooltip secondary text.                                                                                                                             |
| Input  | `icon`                             | `string \| undefined`               | Optional heading icon name.                                                                                                                                 |
| Input  | `iconTone`                         | `DsCardIconTone`                    | Default `primary`.                                                                                                                                          |
| Input  | `badge`                            | `string \| undefined`               | Metadata badge rendered in the header.                                                                                                                      |
| Input  | `badgeVariant`                     | `DsBadgeVariant`                    | Default `neutral`.                                                                                                                                          |
| Input  | `tags`                             | `readonly string[]`                 | Default `[]`; kept for host contract compatibility, not rendered in the frame header.                                                                       |
| Input  | `cols`, `rows`                     | `number \| undefined`               | Workspace-only size readout when both are set.                                                                                                              |
| Input  | `manageable`                       | `boolean`                           | Workspace-only edit/remove and drag handle controls; a headerless manageable frame keeps a floating edit action.                                            |
| Input  | `collapsible`                      | `boolean`                           | Workspace-only collapse toggle.                                                                                                                             |
| Input  | `collapsed`                        | `boolean`                           | Workspace-only collapsed state; disabled while `hideHeader` is true.                                                                                        |
| Input  | `hideHeader`                       | `boolean`                           | Default `false`; removes the entire header for workspace and preview variants and disables effective collapse so content is never hidden without a control. |
| Input  | `headerTemplate`                   | `TemplateRef<unknown> \| undefined` | Optional widget-provided header template rendered in the frame header or a headerless strip.                                                                |
| Input  | `transparentBackground`            | `boolean`                           | Default `false`; removes the frame surface, border, shadow, and header background and divider line.                                                         |
| Input  | `movable`                          | `boolean`                           | Window-only move handle when not maximized.                                                                                                                 |
| Input  | `maximized`                        | `boolean`                           | Workspace and window restore state and label.                                                                                                               |
| Input  | `canMaximize`                      | `boolean`                           | Workspace and window maximize control visibility.                                                                                                           |
| Input  | `canClose`                         | `boolean`                           | Window-only close control visibility.                                                                                                                       |
| Input  | `loading`                          | `boolean`                           | Shows loading state in the frame body.                                                                                                                      |
| Input  | `loadingLabel`                     | `string`                            | Default `Loading`; visible loading text and spinner accessible label.                                                                                       |
| Input  | `error`                            | `string \| undefined`               | Shows error state with optional retry.                                                                                                                      |
| Input  | `errorTitle`                       | `string`                            | Default `Something went wrong`; heading for the error state.                                                                                                |
| Input  | `showRetry`                        | `boolean`                           | Default `true`; shows the retry button in the error state.                                                                                                  |
| Input  | `retryLabel`                       | `string`                            | Default `Retry`; label for the error state retry button.                                                                                                    |
| Output | `edit`, `remove`, `toggleCollapse` | `void`                              | Workspace frame actions.                                                                                                                                    |
| Output | `toggleMaximize`                   | `void`                              | Workspace and window maximize/restore action.                                                                                                               |
| Output | `close`, `moveStart`               | `void` / `PointerEvent`             | Window frame actions.                                                                                                                                       |
| Output | `retry`                            | `void`                              | Error-state retry action.                                                                                                                                   |

The frame renders loading, error, and retry states inside the shell, so host wrappers always retain frame controls while a remote loads or fails.
The frame loading and error states use `ds-empty-state` with `fill` so they occupy the full body; the complete loading stage map and widget content recipe live in [loading-states.md](../../../docs/loading-states.md).
If both `loading` and `error` are set, `loading` takes precedence.
The frame sets `aria-busy` while loading and the error state uses `role="alert"`.
Workspace collapse keeps the body mounted while hidden so widget state and subscriptions survive collapse and expand.
When `hideHeader` is true the frame does not render the header element at all, and the effective collapsed state stays false so the body is never hidden without a control to expand it.
A manageable headerless frame keeps a floating edit button over the top trailing corner of the content so the header can be restored from the widget editor in the UI.
The workspace variant renders a maximize button beside the collapse toggle when `canMaximize` is true and the frame is expanded, labels it `Maximize <title>` or `Restore <title>`, and hides the drag handle, collapse toggle, and size readout while maximized.
A maximized headerless workspace frame renders a floating restore action so it can never be left without a way to restore.
The root section keeps `aria-label` set to `title` so headerless content still has an accessible name, and it exposes a `data-headerless="true"` attribute when the header is hidden.
When `transparentBackground` is true the frame adds the `widget-frame--transparent` modifier, which removes the surface background, border, and shadow and makes the header background and divider border transparent while keeping content padding, layout, and state.
The window variant always keeps its header for move, maximize, and close controls, hides maximize controls below `sm`, and delegates drag, resize, maximize, and close behavior to `ds-dialog` and the host.
When `headerTemplate` is set, the frame renders it in a wrapping row below the title row inside the frame header with `data-test="wframe-widget-header"`, and hides it while the frame is collapsed.
When `hideHeader` hides the frame header and `headerTemplate` is set, the frame renders the template in a token-styled strip above frame content with the same test ID, so headerless placements keep widget controls without host chrome; transparent frames render that strip without border or background.
The header slot is driven by `WidgetHeaderSlotService`, a shared singleton keyed by `WidgetHeaderSlotKey` (`appId`, `workspaceId`, `widgetId`) through `widgetHeaderSlotKey()`; widget remotes register a `TemplateRef` for their placement identity and unregister it when destroyed.

### `WidgetContent`

Widget remotes wrap their content in `app-widget-content`.
It owns padded, scrollable content layout with optional fixed header and footer strips using `[widgetContentHeader]` and `[widgetContentFooter]`.
The header strip renders above the scrolling body, wraps at narrow widths, and carries `data-test="wcontent-header"`; the footer strip carries `data-test="wcontent-footer"`.
Widget-specific headers, footers, and actions can use this content layout; use the content header when controls should stay inside scrolling content, or register a frame header template through `WidgetHeaderSlotService` when controls belong beside the host frame title.

### `WidgetPreviewShell`

`app-widget-preview-shell` wraps a standalone remote preview with `WidgetFrame variant="preview"` from the widget metadata.
It accepts an optional `headerSlotKey` input and resolves the registered `WidgetHeaderSlotService` template for that key so standalone previews show widget header controls.
Remote shells use it so preview chrome matches host rendering without duplicating frame markup.

## Host integration

The host supplies all frame configuration and handles all frame outputs:

- `WorkspaceWidgetSlot` renders `RemoteWidget`, which wraps remote content in a workspace frame, resolves the widget header template for its placement identity, and forwards frame actions directly to `WorkspaceGrid`.
- `WidgetDialogWindow` renders a headerless `ds-dialog` containing `RemoteWidget` with a window frame, resolves the same widget header template, and wires drag, maximize, and close to the dialog host.
- Standalone `RemoteShell` components wrap content in `WidgetPreviewShell` and pass the preview placement `headerSlotKey` when the widget registers header controls.
- The host resolves `hideHeader` and `transparentBackground` from the workspace placement override, then the widget metadata `frame` default, then `DEFAULT_WIDGET_FRAME_CONFIG`.

Widget remotes receive only the content contract from `@shared-state/shared-state`: identity, optional dialog context, and `onAction`.
They do not receive frame chrome inputs or emit frame actions; header controls are contributed through `WidgetHeaderSlotService` using the same placement identity.

## Styling

All styles consume semantic `--ds-*` tokens through `@design-system/styles` mixins and shared custom properties from the design system runtime.
The frame composes `ds-icon-tile`, `ds-drag-handle`, `ds-badge`, `ds-icon-button`, `ds-empty-state`, and `ds-button` primitives.
The window variant owns the dialog visual surface while `ds-dialog` provides positioning, resize handles, backdrop, focus, and modal behavior.

## Storybook

Colocated stories in `widget-frame.stories.ts` preview the frame through the shared workspace Storybook configured in `libs/design-system/ui/.storybook`.
The stories cover workspace, window, and preview variants, expanded and collapsed states, interactive collapse toggling, non-collapsible, manageable toolbar, loading and error states, headerless and transparent presentation, projected content header and footer slots, frame header slot templates in normal, collapsed, and headerless states, long content, long titles, and a mobile viewport preset.
The shared Storybook registers `@storybook/addon-docs`, enables global autodocs, and uses `@storybook/angular-vite` in-process Angular metadata extraction without Compodoc; widget stories render the host-owned frame through the shared widget story helper in `storybook/widget-story-host.ts`, with widget content actions visible in the Actions panel.
Per-widget stories focus on content, metadata frame defaults, sizing, and dialog context while exhaustive frame chrome coverage stays in `widget-frame.stories.ts`.
Run `npx nx run design-system:storybook`, or `npx nx run design-system:build-storybook` and `npm run test:deploy-storybook` for the static build smoke test; see [storybook.md](../../../docs/storybook.md) and [ADR 0006](../../../docs/adr/0006-showcase-shell-workbench-and-mobile.md).
