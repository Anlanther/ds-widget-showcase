# Widget Frame

`@widget-frame/widget-frame` provides the shared `app-widget-frame` shell used by every showcase widget remote instead of `ds-card`.
The library is not part of `@design-system/*` because the frame encodes workbench chrome such as Gridster drag handles, widget tags, grid size display, and widget management actions; see [ADR 0004](../../../docs/adr/0004-shared-widget-libraries-and-toolkits.md).
Shared widget content that is not shell chrome belongs in `@widget-kit/<domain>` libraries; see [ADR 0004](../../../docs/adr/0004-shared-widget-libraries-and-toolkits.md) and [shared-widget-components.md](../../../docs/shared-widget-components.md).
Widget-kit components do not import the frame; each widget renders `app-widget-frame` around shared content.

## Public API

`src/index.ts` re-exports:

- `WidgetFrame` (`app-widget-frame`)
- `WidgetFrameHeader` (`[widgetFrameHeader]`)
- `WidgetFrameFooter` (`[widgetFrameFooter]`)

| Kind   | Name                    | Type                  | Notes                                                                                                                                                                                                    |
| ------ | ----------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Input  | `title`                 | `string` (required)   | Heading and accessible name for the toolbar actions.                                                                                                                                                     |
| Input  | `subtitle`              | `string \| undefined` | Secondary heading text, exposed as the title tooltip on the widget name.                                                                                                                                 |
| Input  | `icon`                  | `string \| undefined` | Optional small heading icon name.                                                                                                                                                                        |
| Input  | `iconTone`              | `DsCardIconTone`      | Default `primary`; controls heading icon tone.                                                                                                                                                           |
| Input  | `tags`                  | `readonly string[]`   | Default `[]`; kept for host contract compatibility, not rendered in the frame header.                                                                                                                    |
| Input  | `cols`                  | `number \| undefined` | Current grid column span; the size readout is hidden unless both `cols` and `rows` are set.                                                                                                              |
| Input  | `rows`                  | `number \| undefined` | Current grid row span.                                                                                                                                                                                   |
| Input  | `manageable`            | `boolean`             | Default `false`; shows the drag handle and edit/remove actions when true.                                                                                                                                |
| Input  | `collapsible`           | `boolean`             | Default `false`; shows the collapse toggle in the heading row.                                                                                                                                           |
| Input  | `collapsed`             | `boolean`             | Default `false`; hides the drag handle, header slot content, size readout, edit/remove actions, body, and footer while keeping them mounted. Disabled while `hideHeader` is true.                        |
| Input  | `hideHeader`            | `boolean`             | Default `false`; removes the entire header, including the drag handle, icon, title, header slot, size readout, actions, and collapse toggle, but keeps a floating edit action when `manageable` is true. |
| Input  | `transparentBackground` | `boolean`             | Default `false`; removes the frame surface, border, shadow, and header and footer backgrounds and divider lines.                                                                                         |
| Input  | `loading`               | `boolean`             | Default `false`; shows a centered loading state in place of widget content.                                                                                                                              |
| Input  | `loadingLabel`          | `string`              | Default `Loading`; visible loading text and spinner accessible label.                                                                                                                                    |
| Input  | `error`                 | `string \| undefined` | Error message; when set, shows an error state in place of widget content.                                                                                                                                |
| Input  | `errorTitle`            | `string`              | Default `Something went wrong`; heading for the error state.                                                                                                                                             |
| Input  | `showRetry`             | `boolean`             | Default `true`; shows the retry button in the error state.                                                                                                                                               |
| Input  | `retryLabel`            | `string`              | Default `Retry`; label for the error state retry button.                                                                                                                                                 |
| Output | `edit`                  | `void`                | Emitted from the toolbar edit action.                                                                                                                                                                    |
| Output | `remove`                | `void`                | Emitted from the toolbar remove action.                                                                                                                                                                  |
| Output | `retry`                 | `void`                | Emitted when the error state retry button is activated.                                                                                                                                                  |
| Output | `toggleCollapse`        | `void`                | Emitted when the header collapse toggle is activated.                                                                                                                                                    |

## Layout and slots

The frame fills its host with `width: 100%` and `height: 100%`, so it matches the Gridster item size provided by the host.
The header is a single compact row containing the drag handle, a small icon tile, the widget name, projected `[widgetFrameHeader]` items, the size readout, the edit/remove actions, and the collapse toggle when `collapsible` is true.
The content area is a vertical flex container with `flex: 1` and `min-height: 0`, so widget content stretches to the available frame height and scrolls inside the frame.
The footer renders only when `[widgetFrameFooter]` content is projected.
When `collapsed` is true the frame hides the drag handle, the widget-level header slot, the size readout, the edit/remove actions, the body, and the footer while keeping the body mounted, so widget state, data, and subscriptions survive collapse and expand.
The collapsed header keeps only the icon, name, and toggle, which fits a single 72 pixel grid row across densities, and the toggle exposes `aria-expanded` and `aria-controls` for the content region.
When `hideHeader` is true the frame does not render the header element at all, and the effective collapsed state stays false so the body is never hidden without a control to expand it.
A manageable headerless frame keeps a floating edit button over the top trailing corner of the content so the header can be restored from the widget editor in the UI.
The root section keeps `aria-label` set to `title` so headerless content still has an accessible name, and it exposes a `data-headerless="true"` attribute when the header is hidden.
The body, loading state, error state, and footer behave as they do with a visible header.
When `transparentBackground` is true the frame adds the `widget-frame--transparent` modifier, which removes the surface background, border, and shadow and makes the header and footer backgrounds and divider borders transparent while keeping content padding, layout, scrolling, radius clipping, and token-driven text colors unchanged.
When `loading` is true, the content area shows a spinner and label instead of widget content and the footer is hidden.
When `error` is set, the content area shows an alert with the error title, message, and optional retry button instead of widget content and the footer is hidden.
If both `loading` and `error` are set, `loading` takes precedence.
The frame sets `aria-busy` while loading and the error state uses `role="alert"`.

Content projection is intended for widget templates only:

- `[widgetFrameHeader]` adds widget-level items inline in the header row, such as badges or status chips; they are hidden while collapsed.
- Default content renders in the stretchable content area.
- `[widgetFrameFooter]` adds footer actions such as the send button.

## Host integration

Every widget declares the single `host` input from `@shared-state/shared-state` and maps its frame chrome fields (`title`, `subtitle`, `icon`, `iconTone`, `badge`, `badgeVariant`, `tags`, `cols`, `rows`, `manageable`, `collapsible`, `collapsed`, `hideHeader`, and `transparentBackground`) to the frame.
The host resolves `hideHeader` and `transparentBackground` from the workspace placement override, then the widget metadata `frame` default, then `DEFAULT_WIDGET_FRAME_CONFIG`.
A headerless placement has no drag handle, so it cannot be dragged from the header; resize behavior and the widget editor remain available through host controls, and the frame's floating edit button emits `edit`.
The widget forwards frame `edit`, `remove`, and `toggleCollapse` outputs through `host().onAction` as `edit`, `remove`, and `toggle-collapse` `WidgetAction` intents; `WorkspaceGrid` maps `edit` and `remove` to its `editWidget` and `removeWidget` outputs and handles `toggle-collapse` through `WidgetCollapseStore`.
The host sets `manageable` only when widget management is allowed and the widget is not locked, while collapse remains available to every role.
Collapse state is keyed per user by stable widget type ID, so every placement of the same type shares the collapsed state.
The drag handle keeps the `widget-drag-handle` class expected by Gridster's `dragHandleClass` option.
In the compact showcase workbench, the frame fills a full-width stacked item; the frame header toolbar wraps and uses shared touch target sizing, and the frame content scrolls internally.

## Styling

All styles consume semantic `--ds-*` tokens through `@design-system/styles` mixins and shared `--ds-*` custom properties from the shared design system runtime, so themes, dark mode, and density changes apply to remote widgets without frame-specific providers.
The frame composes `ds-icon-tile` for the small heading icon, `ds-drag-handle` for the toolbar drag handle, `ds-empty-state` for loading and error states, and shared mixins for the surface, typography, truncation, transitions, and focus ring.
The frame consumes `@design-system/styles` through `lib.styleIncludePaths` in `ng-package.json`.
The transparent modifier selectors live after the base rules in `widget-frame.scss` and use `transparent` and `none` declarations instead of `::ng-deep` or `!important`.

## Storybook

Colocated stories in `widget-frame.stories.ts` preview the frame through the shared design-system Storybook configured in `libs/design-system/ui/.storybook`.
The stories cover expanded and collapsed states, interactive collapse toggling, non-collapsible, manageable toolbar, loading, error, headerless, headerless manageable, headerless collapsed, transparent, headerless and transparent combined, headerless loading, headerless error, projected header and footer slots, long content, long titles, and a mobile viewport preset.
Run `npx nx run design-system:storybook`, or `npx nx run design-system:build-storybook` and `npm run test:deploy-storybook` for the static build smoke test; see [ADR 0006](../../../docs/adr/0006-showcase-shell-workbench-and-mobile.md).
