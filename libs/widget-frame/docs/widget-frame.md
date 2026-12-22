# Widget Frame

`@widget-frame/widget-frame` provides the shared `app-widget-frame` shell used by every showcase widget remote instead of `ds-card`.
The library is not part of `@design-system/*` because the frame encodes workbench chrome such as Gridster drag handles, widget tags, grid size display, and widget management actions; see [ADR 0006](../../../docs/adr/0006-shared-widget-libraries-and-grid-toolkit.md).
Shared widget content that is not shell chrome belongs in `@widget-kit/<domain>` libraries; see [ADR 0006](../../../docs/adr/0006-shared-widget-libraries-and-grid-toolkit.md) and [shared-widget-components.md](../../../docs/shared-widget-components.md).
Widget-kit components do not import the frame; each widget renders `app-widget-frame` around shared content.

## Public API

`src/index.ts` re-exports:

- `WidgetFrame` (`app-widget-frame`)
- `WidgetFrameHeader` (`[widgetFrameHeader]`)
- `WidgetFrameFooter` (`[widgetFrameFooter]`)

| Kind   | Name           | Type                  | Notes                                                                                       |
| ------ | -------------- | --------------------- | ------------------------------------------------------------------------------------------- |
| Input  | `title`        | `string` (required)   | Heading and accessible name for the toolbar actions.                                        |
| Input  | `subtitle`     | `string \| undefined` | Secondary heading text.                                                                     |
| Input  | `icon`         | `string \| undefined` | Optional heading icon name.                                                                 |
| Input  | `iconTone`     | `DsCardIconTone`      | Default `primary`; controls heading icon tone.                                              |
| Input  | `tags`         | `readonly string[]`   | Default `[]`; rendered as outline badges in the toolbar.                                    |
| Input  | `cols`         | `number \| undefined` | Current grid column span; the size readout is hidden unless both `cols` and `rows` are set. |
| Input  | `rows`         | `number \| undefined` | Current grid row span.                                                                      |
| Input  | `manageable`   | `boolean`             | Default `false`; shows the drag handle and edit/remove actions when true.                   |
| Input  | `loading`      | `boolean`             | Default `false`; shows a centered loading state in place of widget content.                 |
| Input  | `loadingLabel` | `string`              | Default `Loading`; visible loading text and spinner accessible label.                       |
| Input  | `error`        | `string \| undefined` | Error message; when set, shows an error state in place of widget content.                   |
| Input  | `errorTitle`   | `string`              | Default `Something went wrong`; heading for the error state.                                |
| Input  | `showRetry`    | `boolean`             | Default `true`; shows the retry button in the error state.                                  |
| Input  | `retryLabel`   | `string`              | Default `Retry`; label for the error state retry button.                                    |
| Output | `edit`         | `void`                | Emitted from the toolbar edit action.                                                       |
| Output | `remove`       | `void`                | Emitted from the toolbar remove action.                                                     |
| Output | `retry`        | `void`                | Emitted when the error state retry button is activated.                                     |

## Layout and slots

The frame fills its host with `width: 100%` and `height: 100%`, so it matches the Gridster item size provided by the host.
The header contains the widget toolbar, the icon, the title and subtitle, and an optional widget-level header slot.
The content area is a vertical flex container with `flex: 1` and `min-height: 0`, so widget content stretches to the available frame height and scrolls inside the frame.
The footer renders only when `[widgetFrameFooter]` content is projected.
When `loading` is true, the content area shows a spinner and label instead of widget content and the footer is hidden.
When `error` is set, the content area shows an alert with the error title, message, and optional retry button instead of widget content and the footer is hidden.
If both `loading` and `error` are set, `loading` takes precedence.
The frame sets `aria-busy` while loading and the error state uses `role="alert"`.

Content projection is intended for widget templates only:

- `[widgetFrameHeader]` adds widget-level header components such as badges or status chips.
- Default content renders in the stretchable content area.
- `[widgetFrameFooter]` adds footer actions such as the send button.

## Host integration

Every widget declares the single `host` input from `@shared-state/shared-state` and maps its frame chrome fields (`title`, `subtitle`, `icon`, `iconTone`, `badge`, `badgeVariant`, `tags`, `cols`, `rows`, and `manageable`) to the frame.
The widget forwards frame `edit` and `remove` outputs through `host().onAction` as `edit` and `remove` `WidgetAction` intents, which `WorkspaceGrid` maps to its `editWidget` and `removeWidget` outputs.
The host sets `manageable` only when widget management is allowed and the widget is not locked.
The drag handle keeps the `widget-drag-handle` class expected by Gridster's `dragHandleClass` option.
In the compact showcase workbench, the frame fills a full-width stacked item; the frame header toolbar wraps and uses shared touch target sizing, and the frame content scrolls internally.

## Styling

All styles consume semantic `--ds-*` tokens through `@design-system/styles` mixins and shared `--ds-*` custom properties from the shared design system runtime, so themes, dark mode, and density changes apply to remote widgets without frame-specific providers.
The frame composes `ds-header` for the header heading, subtitle, icon tile, and widget header slot, `ds-drag-handle` for the toolbar drag handle, `ds-empty-state` for loading and error states, and shared mixins for the surface, typography, transitions, and focus ring.
The frame consumes `@design-system/styles` through `lib.styleIncludePaths` in `ng-package.json`.
