# Core Doc Viewer Widget

`apps/widgets/core/data-display/core-doc-viewer` is the Core Doc Viewer widget remote, exposed as `./Widget` and `./Metadata` and registered in the showcase module federation manifest as `widgets_core_doc_viewer` on port `4213`.

## Behavior

- The widget is dialog-first and reads a source from `host().dialog?.context`, using `url`, optional `title`, and optional `kind`.
- `parseCoreDocViewerSource()` in `src/app/models/core-doc-viewer.model.ts` accepts only `http` and `https` URLs, resolves the title from the context or URL host, and infers `pdf` from a `.pdf` path or defaults to `web`.
- Without dialog context the widget renders the `No source selected` empty state.
- With invalid context, including unsafe schemes such as `javascript:`, the widget renders the `Source unavailable` empty state.
- With a valid source the widget renders a toolbar with the kind badge, title, URL, Reload, and Open in new tab actions, followed by a viewport-filling frame.
- PDF sources render in an unsandboxed `iframe` so the browser native PDF viewer can display them.
- Website sources render in a sandboxed `iframe` with `allow-scripts allow-popups allow-forms` and `referrerpolicy="no-referrer"`.
- Every source shows the fallback hint and the Open in new tab action because sites can refuse framing through `X-Frame-Options` or CSP `frame-ancestors`.
- The widget keeps only transient component state and does not persist widget state.

## Host opening flow

`ai-chat-demo` opens the viewer through `HostCommandType.WidgetDialogOpen` with `widgetType: "core-doc-viewer"` and a bounded flat string `context`.
The host creates a transient dialog instance and prunes its state on close.
The viewer renders content only; the host owns the dialog and window frame, title bar, move, maximize, and close controls.

## Responsive layout

The viewer fills `app-widget-content` with a flex column, keeps the toolbar wrapping at narrow widths, and lets the frame fill the remaining height with `flex: 1 1 auto` and `min-height: 0`.
Below `sm`, the host dialog presents as a bottom sheet.

## Features

- Dialog-first viewer that reads a PDF or website source from host dialog context.
- Parses and validates `http` and `https` URLs, resolves a fallback title, and infers PDF or website kind.
- Renders a kind badge, title, URL, Reload, and Open in new tab toolbar.
- Renders PDF sources in an unsandboxed `iframe` and websites in a sandboxed `iframe` with `referrerpolicy="no-referrer"`.
- Shows explicit empty and invalid source states when dialog context is absent or unsafe.
- Shows a fallback hint because sites can refuse framing through `X-Frame-Options` or CSP.

## Design system components

| Package             | Class          | Selector         |
| ------------------- | -------------- | ---------------- |
| `@design-system/ui` | `DsBadge`      | `ds-badge`       |
| `@design-system/ui` | `DsButton`     | `ds-button`      |
| `@design-system/ui` | `DsEmptyState` | `ds-empty-state` |

## Custom components

| Component                  | Path                                                       | Purpose                                                                                                      |
| -------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `CoreDocViewer`            | `src/app/core-doc-viewer.ts`                               | Widget shell parsing dialog context, sanitizing frame URLs, and rendering toolbar, iframe, and empty states. |
| `parseCoreDocViewerSource` | `src/app/models/core-doc-viewer.model.ts`                  | Pure helper validating source URLs, resolving titles, and inferring kind.                                    |
| `WidgetContent`            | `libs/widget-frame/src/lib/widget-frame/widget-content.ts` | Host frame content container.                                                                                |

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `CoreDocViewer` with `WidgetStoryHost` from `@workspace/storybook`.
[storybook/docs](../storybook/docs/index.ts) splits the widget documentation content into section files composed by `index.ts` with `buildWidgetStoryDocs` from `@workspace/storybook`.
[storybook/mocks](../storybook/mocks/index.ts) splits story args, presets, PDF, website, and invalid dialog contexts, and the Actions spies into concept files re-exported through `index.ts`.
[core-doc-viewer.stories.ts](../storybook/core-doc-viewer.stories.ts) surfaces the widget under `Widgets/Core/Data Display/Core Doc Viewer` with `ResizableWidgetFrame`, `WindowFrame`, `DialogContextPdf`, `DialogContextWeb`, `InvalidContext`, `CompactFrame`, `Collapsed`, `Manageable`, `MobileViewport`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, and `ContentError` stories.
Stories use a same-origin Storybook document URL so no external network request is required.

## Test IDs

- `core-doc-viewer-root`, `core-doc-viewer-content`, `core-doc-viewer-toolbar`, `core-doc-viewer-kind`, `core-doc-viewer-title`, `core-doc-viewer-url`, `core-doc-viewer-reload`, `core-doc-viewer-open`, `core-doc-viewer-pdf`, `core-doc-viewer-web`, `core-doc-viewer-fallback`, and `core-doc-viewer-empty`.
