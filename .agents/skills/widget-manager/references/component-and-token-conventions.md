# Component and Token Conventions

Use this when writing or reviewing widget component code, SCSS, or token usage.

## Component conventions

- Selector `app-<name>`, class `<Name>`, standalone with the default `OnPush` change detection.
- Use `.ts`, `.html`, and `.scss` files with relative `templateUrl` and `styleUrl`.
- Expose the shared host contract as the single `host` input: `readonly host = input.required<WidgetHostInputs>()` from `@shared-state/shared-state`, and read `appId`, `widgetId`, `workspaceId`, optional `readOnly`, optional `features`, optional `dialog`, and `onAction` from `host()`; combine feature write actions with `readOnly` and hide placement-scoped feature controls in dialog renders when dialog state is transient.
- Persist widget-owned state through `PersistedWidgetState<TState>` and the shared `WidgetStateService` with a key from `widgetStateKey({ appId, workspaceId, widgetId, key })`; define the state interface, default, schema version, parser, and local key in the widget's own `src/app/models/`, `src/app/constants/`, and `src/app/state/` folders.
- Read optional non-persisted host seed state through `SharedStateService.selectWidgetState<TState>(widgetId, workspaceId)` using the signals from `widgetHostIdentity(this.host)`, with the state type from the widget's own `src/app/models/` folder; use the host seed only as a fallback when no valid saved state exists.
- Follow `state-management` for widget state ownership, reset behavior, persistence, and host actions; keep transient state in widget signals, send per-widget host intents through `host().onAction` including frame toolbar `edit` and `remove` actions, and use `HostCommandService` from `@interop/interop` for generic host capabilities such as app and workspace navigation, navigation lock, host notifications, and `HostCommandType.WidgetDialogOpen`.
- Read optional dialog context from `host().dialog?.context`, validate identifiers, and render normally when `dialog` is absent; dialog instances use transient `dialog:<uuid>` identities, render non-manageable and non-collapsible, and prune their widget state on close. See `references/widget-dialogs.md`.
- Use `injectInterop(widgetHostIdentity(this.host))`, `InteropMessageType`, `createInteropMessage`, and `INTEROP_MESSAGE_CATALOG` from `@interop/interop` for cross-widget pub/sub messages instead of importing peer widgets or emitting DOM events; subscriptions clean up on destroy.
- Render widget content only; do not render `app-widget-frame` in a widget remote because the host owns workspace, window, and preview frame variants. Compose widget content with `app-widget-content` from `@widget-frame/widget-frame` for standard padding, scrolling, and optional `[widgetContentHeader]` and `[widgetContentFooter]` content, or register a header template with `WidgetHeaderSlotService` from `@widget-frame/widget-frame` using `widgetHostIdentity` when controls belong in the host frame header; see [widget-frame.md](../../../../libs/widget-frame/docs/widget-frame.md).
- Prefer existing `@design-system/ui`, `@design-system/forms`, `@design-system/layout`, `@design-system/overlays`, `@design-system/navigation`, `@design-system/data`, `@design-system/disclosure`, `@design-system/pickers`, and `@design-system/tree` primitives over custom markup.
- Use `ds-stack`, `ds-inline`, `ds-empty-state`, `ds-banner`, `ds-icon-tile`, `ds-card`, `ds-header`, and `ds-nav-list` instead of repeating layout, empty state, warning, tone tile, heading, or list styles.
- Render widget loading, error, retry, and empty states inside `app-widget-content` with `ds-empty-state` and both `[fill]="true"` and `[framed]="true"` so they occupy the full content body and follow [loading-states.md](../../../../docs/loading-states.md) for the stages, copy, and specialized chart and table loading patterns.
- Widget component SCSS uses `@use "index" as ds;` with `@design-system/styles` mixins and functions; keep only layout composition in local SCSS.
- Global widget `src/styles.scss` includes `@include ds.base-reset;` and does not repeat the document or box-sizing reset.
- Use signals, `computed()`, `input()`, `model()`, `output()`, and native control flow.
- Route all date and time logic through `DateService` from `@date-service/date-service`; use `dsDate` from `@design-system/pipes` for template date formatting, and allow Angular `DatePipe` only in templates, never for TypeScript date logic.
- Keep interactions accessible with accessible names, focus states, and keyboard behavior.
- Keep widgets usable in the compact stacked mobile layout below `lg`: avoid fixed desktop widths, wrap or scroll toolbars and action rows, keep essential controls visible, and follow `.github/instructions/mobile-instructions.md` for touch targets, hover gating, safe areas, and breakpoints.
- Add stable `data-test` attributes to every interactive or asserted element, following `.github/instructions/test-ids-instructions.md` with the widget scope from the scope table.
- Set the widget content root component test ID through component `host` metadata as `<scope>-root`; the host-owned frame carries `data-test="wframe-root"`, and widget content uses `app-widget-content`. Use stable model IDs or metadata types for dynamic list keys, never indexes or visible copy.
- The module exposed as `./Widget` default-exports only the standalone content component; the host provides `provideDesignSystem` and passes the content contract through the single `host` input, including `appId`, `widgetId`, `workspaceId`, optional `dialog` context, and `onAction`.
- Do not declare design system providers inside the exposed widget component and never import from `apps/showcase`; the standalone preview provides its own design system in `src/bootstrap.ts`.
- The module exposed as `./Metadata` default-exports the widget's `WidgetMetadata`; keep widget-local models, constants, and metadata values inside `src/app/`.
- Use `@widget-kit/<domain>` components for content shared by multiple widgets through `widget-kit-manager`; keep only widget-specific wrappers, host contract mapping, and adapters in the widget.
- Never import from another widget remote or from `apps/showcase`; shared components belong in `@widget-kit/<domain>`, `@design-system/*`, `@interop/interop`, `@shared-state/shared-state`, or a service library.
- Pass widget identity and context to shared widget components through explicit inputs, and adapt their outputs to `host().onAction`, frame inputs, and channel identity in the widget.
- Keep API calls in domain services; a data-aware shared component injects the service and follows `state-management` and `mock-services-manager` instead of calling `HttpClient` directly.
- Do not duplicate shared component markup or styles in the widget; read `widget-kit-manager` and [shared-widget-components.md](../../../../docs/shared-widget-components.md).

## Tokens and themes

- Style only with `--ds-*` semantic tokens from `@design-system/tokens`.
- Never hardcode colors, rgb values, fonts, radii, shadows, or design spacing in widget SCSS or TS.
- Follow `styling-manager` and its `references/review-checklist.md` for mixin versus primitive selection, lint rules, and visual verification.
- Widgets must render at `sm` 16px, `md` 24px, and `lg` 32px density.
- Widgets must respond correctly to every token library in `DS_THEMES` (`indigo-slate`, `ember-clay`, `teal-pine`) and both light and dark color schemes.
- Widgets must work on coarse-pointer portrait and landscape mobile viewports with touch-sized controls, 16px text-entry text, viewport-contained overlays, and no horizontal overflow.
- Read live values from `DsDesignSystemService` or `getDsTheme()` when displaying token values; bind CSS variables for visual styling.
- The host and remote share one singleton Angular and design system runtime, so the host's `DsDesignSystemService` and root CSS variables drive remote widget rendering without remote-specific theme wiring.
- Follow `ds-manager` for token override and theme verification rules.
