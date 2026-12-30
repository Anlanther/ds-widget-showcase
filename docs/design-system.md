# Design System

The design system is split into framework-agnostic token, style, and icon packages plus multiple Angular component packages grouped by domain.
Tokens and icons have no Angular dependency, so non-Angular consumers and tooling can use the same contract.
Each Angular component family has its own Nx library, package, build target, and release entry so separate teams can contribute and ship without sharing one large component library.
The design system is product-agnostic; components that carry widget-domain models, API calls, or workbench behavior belong in `@widget-kit/<domain>` or `@widget-frame/widget-frame`, not in these packages; see [shared-widget-components.md](./shared-widget-components.md).

## Packages

| Package                     | Location                        | Responsibility                                                                                                                                                                                                                                                        |
| --------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@design-system/tokens`     | `libs/design-system/tokens`     | Named token libraries (`indigo-slate`, `ember-clay`, `teal-pine`) with light and dark palettes including configurable accent palettes, shared density scales including `--ds-accent-width`, generated defaults and static CSS, token types, runtime CSS generation.   |
| `@design-system/styles`     | `libs/design-system/styles`     | Framework-agnostic SCSS mixins, functions, breakpoints, touch, safe-area, and base reset helpers that emit semantic `--ds-*` custom properties.                                                                                                                       |
| `@design-system/icons`      | `libs/design-system/icons`      | Icon definition types, categorized built-in SVG icon registry including maximize and minimize controls, and fallback icon name.                                                                                                                                       |
| `@design-system/ui`         | `libs/design-system/ui`         | Angular provider, service, density directive, and foundational standalone primitives including `ds-header`, `ds-icon-tile`, `ds-empty-state`, `ds-banner`, `ds-page-header`, `ds-key-metrics`, `ds-switch-indicator`, `ds-message-bubble`, and `ds-typing-indicator`. |
| `@design-system/navigation` | `libs/design-system/navigation` | Navigation lists with collapsed mode, tabs, tab bars, lists, and steppers.                                                                                                                                                                                            |
| `@design-system/forms`      | `libs/design-system/forms`      | Form controls, inputs, `ControlValueAccessor` components, the `ds-composer` message input, and the `ds-rich-text-editor`.                                                                                                                                             |
| `@design-system/overlays`   | `libs/design-system/overlays`   | Menus, anchored popovers, resizable and maximizable dialogs, bottom sheets, snackbars, tooltips, hover cards, citation chips, and shared overlay infrastructure.                                                                                                      |
| `@design-system/layout`     | `libs/design-system/layout`     | Stack, inline, divider, toolbar, grid list with numeric gutters, and sidenav primitives.                                                                                                                                                                              |
| `@design-system/data`       | `libs/design-system/data`       | Sort headers, tables, tree tables, grouped tables, cell template directives, and paginators.                                                                                                                                                                          |
| `@design-system/disclosure` | `libs/design-system/disclosure` | Accordions and expansion panels.                                                                                                                                                                                                                                      |
| `@design-system/pickers`    | `libs/design-system/pickers`    | Date and time pickers, including the inline calendar.                                                                                                                                                                                                                 |
| `@design-system/pipes`      | `libs/design-system/pipes`      | Shared standalone Angular pipes, including `dsDate` date formatting backed by `@date-service/date-service`.                                                                                                                                                           |
| `@design-system/tree`       | `libs/design-system/tree`       | Shared hierarchy core, draggable tree with CRUD editing and configurable node slots, checkbox tree, checkbox tree summary, and tree select.                                                                                                                           |

Dependency direction is enforced with Nx tags and `@nx/enforce-module-boundaries`.
The graph shows the component-family dependencies; component packages other than `@design-system/pipes` also depend directly on `@design-system/tokens`.

```mermaid
graph TD
  apps["applications"] --> forms["@design-system/forms"]
  apps --> pickers["@design-system/pickers"]
  apps --> overlays["@design-system/overlays"]
  apps --> navigation["@design-system/navigation"]
  apps --> layout["@design-system/layout"]
  apps --> data["@design-system/data"]
  apps --> disclosure["@design-system/disclosure"]
  apps --> tree["@design-system/tree"]
  apps --> pipes["@design-system/pipes"]
  apps --> ui["@design-system/ui"]
  forms --> overlays
  pickers --> overlays
  pickers --> date["@date-service/date-service"]
  pipes --> date
  forms --> ui
  pickers --> ui
  data --> tree
  tree --> forms
  tree --> overlays
  tree --> ui
  overlays --> ui
  navigation --> ui
  data --> ui
  disclosure --> ui
  ui --> tokens["@design-system/tokens"]
  ui --> icons["@design-system/icons"]
  layout --> tokens
```

`@design-system/layout` depends only on `@design-system/tokens`.
`@design-system/ui` depends on `@design-system/tokens` and `@design-system/icons` and re-exports both packages.
Every component package except `@design-system/layout`, `@design-system/ui`, and `@design-system/pipes` depends on `@design-system/ui` and directly on `@design-system/tokens`; `@design-system/forms` and `@design-system/pickers` also depend on `@design-system/overlays`, and `@design-system/tree` depends on `@design-system/forms` for its inline rename input and on `@design-system/overlays` for the tree-select panel; `@design-system/data` depends on `@design-system/tree` for the shared hierarchy core used by tree tables and grouped tables.
`@design-system/styles` is framework-agnostic and consumed through Sass include paths rather than TypeScript imports, so it does not alter the runtime dependency graph or Module Federation shared config.
`@design-system/pickers` and `@design-system/pipes` also depend on `@date-service/date-service` for date parsing, arithmetic, formatting, and template date formatting.
Widget composition layers such as `@widget-kit/<domain>` (grid, chart, chat and instrument families) and `@widget-frame/widget-frame` consume these packages without changing the design system dependency direction.
Each widget-kit family records its maintainers, reviewers, supported consumers, compatibility window and consumer validation commands in the owning project's `sharedPackages` registry entry and is registered in `createSharedConfig()`.
Chat UI composition follows the same split: generic primitives (`ds-message-bubble`, `ds-typing-indicator`, `ds-composer`, `ds-chip`, `ds-citation-chip`, `ds-avatar`, `ds-banner`, `ds-expansion-panel`) stay in the design system, while the message list, source list, message actions, markdown rendering, conversation list, and attachment list live in `@widget-kit/chat`; see [shared-widget-components.md](./shared-widget-components.md).

## Choosing tabs, buttons, and toggles

Choose controls by navigation and state intent rather than appearance:

- Use `ds-tabs` for peer content destinations or page-level sections that switch the main content region, where the selection is navigational and usually route-addressable or shell-tab state, such as the shell tabs and the Apps page Directory and My apps views.
- Use `ds-button-toggle-group` for a mutually exclusive local mode or presentation choice inside one widget or toolbar where the destination does not change and the state is component-local, such as the Core Grid editable and server-paged grid modes.
- Use `ds-button` for commands and actions such as Edit, Cancel, Send, New app, Clear filters, or Browse apps, or for an independent toggle with `pressed`.
- Use filter controls (`ds-chip-list`, `ds-select`, `ds-input`) to narrow a collection or data set, not to switch views.

Do not use buttons as a segmented navigation control or restyle buttons to look like tabs. See the [navigation component docs](../libs/design-system/navigation/docs/design-system-components-navigation.md), [form control docs](../libs/design-system/forms/docs/design-system-components-forms-controls.md), and [button docs](../libs/design-system/ui/docs/design-system-components.md).

## Mobile and touch

Components support mobile and coarse-pointer input through shared tokens, Sass helpers, and responsive utilities; see [ADR 0006](./adr/0006-showcase-shell-workbench-and-mobile.md) and [mobile-instructions.md](../.github/instructions/mobile-instructions.md).

- Density token scales define `--ds-touch-target-min` (`44px`) and `--ds-form-font-size-min` (`16px`) so touch targets and text-entry sizes stay consistent across themes and densities.
- `@design-system/styles` provides `pointer-coarse`, `hover-capable`, `touch-target`, `touch-target-square`, `touch-hit-area`, `form-text-size`, and safe-area helpers.
- `@design-system/tokens` exports `DS_BREAKPOINTS`, `dsBreakpointDownQuery`, and `dsBreakpointUpQuery`; `@design-system/ui` exposes `DsMediaQueryService` for signal-based responsive logic.
- Overlays stay viewport-capped and scrollable, dialogs become bottom sheets below `sm`, and hover-only styling is gated behind `hover: hover`.
- Showcase switches to a compact workbench below `lg` with a drawer sidebar, stacked full-width widgets, a docked widget menu, and move up and down reorder controls.

## Quick start

Include the static token stylesheet in the application `styles` array.
In this workspace, applications built with Rspack pass it in the options given to `createConfig` in `rspack.config.ts`, for example `../../libs/design-system/tokens/tokens.css` from `apps/showcase/rspack.config.ts`.
When the package is installed from npm, use `@design-system/tokens/tokens.css`.

```ts
export default createConfig({
    options: {
        styles: [
            "../../libs/design-system/tokens/tokens.css",
            "./src/styles.scss",
        ],
    },
});
```

Register the design system in the application configuration.
Configuration is optional; passing no overrides uses the static defaults.

```ts
import { provideDesignSystem } from "@design-system/ui";

export const appConfig: ApplicationConfig = {
    providers: [
        provideDesignSystem({
            theme: "indigo-slate",
            density: "md",
            tokens: {
                colors: { primary: "#0f766e", primaryHover: "#115e59" },
            },
        }),
    ],
};
```

Import components from the package that owns them.

```ts
import {
    DsBanner,
    DsButton,
    DsCard,
    DsEmptyState,
    DsIconTile,
    DsPageHeader,
} from "@design-system/ui";
import { DsDivider, DsInline, DsStack } from "@design-system/layout";
import { DsInput, DsToggle } from "@design-system/forms";
import { DsMenu, DsMenuItem } from "@design-system/overlays";
import { DsTable, DsPaginator } from "@design-system/data";
import { DsAccordion } from "@design-system/disclosure";
import { DsDatepicker } from "@design-system/pickers";
import { DsDatePipe } from "@design-system/pipes";
import { DsTree } from "@design-system/tree";
import { DsTabs, DsNavList } from "@design-system/navigation";
```

## Documentation map

- [design-system-tokens.md](../libs/design-system/tokens/docs/design-system-tokens.md) covers token source files, CSS generation, density, component sizing, and runtime theming.
- [design-system-styles.md](../libs/design-system/styles/docs/design-system-styles.md) covers shared Sass mixins, functions, breakpoints, base reset, and include path setup.
- [styling.md](./styling.md) covers styling layers, primitive selection, and styling validation.
- [design-system-components.md](../libs/design-system/ui/docs/design-system-components.md) covers shared component conventions and the foundational `@design-system/ui` primitives.
- [design-system-development.md](./design-system-development.md) covers workspace layout, token and component workflows, Storybook boundaries, release configuration, and checks.
- [storybook.md](./storybook.md) covers the workspace Storybook catalog, docs addon, global autodocs, Actions, widget storybook folders, shared widget story helper, and validation.
- [shared-widget-components.md](./shared-widget-components.md) covers placement, dependency rules, library layout, service integration, and promotion for components shared by multiple widgets.

## Showcase application

`apps/showcase` is the Angular Module Federation host application built from the design system packages, shared widget libraries, and widget remotes.
It demonstrates the design system at work:

- The top `ds-tab-bar` holds the brand, the permanent Apps tab, the admin-only Compositions and Lifecycle tabs, closable app tabs in visually separated groups, and right-aligned help, notification center, and user menu actions.
- The user menu shows the signed-in workspace role and session groups as read-only entries, switches the token library, light and dark mode, and component density, and logs out; preferences persist per user in the local backend.
- The Apps tab hosts route-addressable Directory and My apps views: the Directory lists apps from the shared backend catalog, My apps lists favourites and suggestions, and both open apps as route-addressable closable tabs at kebab-case routes such as `/interopability-test`, `/console-lab`, and `/orders`; app cards use canonical category-based accent lines from the category registry.
- Admins can create, edit, and delete apps and workspaces through the shared catalog, and the catalog seeds built-in apps with workspaces and initial widgets: `Interopability Test` hosts the messaging widgets, `Console Lab` demonstrates host commands, navigation lock, notifications, and app channels, `Orders` hosts `core-grid` and `core-chart`, and `AI Chat` hosts the streaming `core-chat` assistant widget with citation chips that open `core-doc-viewer` in a host dialog.
- Each workspace renders a resizable, collapsible sidebar beside an angular-gridster2 grid with drag and resize, a floating widget menu, editor dialogs, and keep-alive tabs and workspaces so widgets keep local state and channel subscriptions.
- Below `lg`, the workspace switches to a compact layout with a drawer sidebar, a fixed-height stacked widget feed, reorder controls, a docked widget menu, and safe-area shell padding for phones.
- A simulated OAuth PKCE sign-in flow backed by the local backend drives roles, capabilities, and visible, locked, or hidden access for apps and widgets.
- Every widget consumes semantic tokens and updates immediately when the token library, color scheme, or density changes, including widgets loaded from widget remotes.
- Each widget is an independently deployable Module Federation remote under `apps/widgets/<domain>/<widget-group>/<widget-name>` that exposes `./Widget` and widget-level `./Metadata`; showcase loads remotes and metadata at runtime through its runtime manifest (generated locally from the widget inventory into `apps/showcase/public/module-federation.manifest.json` or served by the local widget gateway) and the shared Angular, design system, and widget-library runtime in `tools/module-federation/shared.ts`.

See [apps/showcase/docs/index.md](../apps/showcase/docs/index.md) for showcase-specific documentation, including [module-federation.md](../apps/showcase/docs/module-federation.md).
Run showcase locally with `npx nx run local-backend:serve`, `npx nx run local-widget-host:serve`, `npx nx run showcase:local`, and `npx nx run local-widget-host:serve-widgets`; see [workspace.md](./workspace.md#common-commands) for the command list.
