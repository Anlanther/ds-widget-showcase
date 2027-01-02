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
| `@design-system/layout`     | `libs/design-system/layout`     | Stack, inline, divider, toolbar, grid list with numeric gutters, auto grid with per-item sizing, and sidenav primitives.                                                                                                                                              |
| `@design-system/data`       | `libs/design-system/data`       | Sort headers, tables, tree tables, grouped tables, cell template directives, and paginators.                                                                                                                                                                          |
| `@design-system/disclosure` | `libs/design-system/disclosure` | Accordions and expansion panels.                                                                                                                                                                                                                                      |
| `@design-system/pickers`    | `libs/design-system/pickers`    | Date and time pickers, including the inline calendar.                                                                                                                                                                                                                 |
| `@design-system/pipes`      | `libs/design-system/pipes`      | Shared standalone Angular pipes, including `dsDate` date formatting backed by `@date-service/date-service`.                                                                                                                                                           |
| `@design-system/tree`       | `libs/design-system/tree`       | Shared hierarchy core, draggable tree with CRUD editing and configurable node slots, checkbox tree, checkbox tree summary, and tree select.                                                                                                                           |

## Dependency direction

Dependency direction is enforced with Nx tags and `@nx/enforce-module-boundaries`; the canonical allowed-tag table lives in [design-system-development.md](./design-system-development.md#dependency-boundaries).
The graph shows the component-family dependencies; it omits the direct `@design-system/tokens` dependency that every component package except `@design-system/pipes` declares.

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

- `@design-system/layout` depends only on `@design-system/tokens`.
- `@design-system/ui` depends on `@design-system/tokens` and `@design-system/icons` and re-exports both packages.
- Every other component package depends on `@design-system/ui` and `@design-system/tokens`; `forms` and `pickers` also depend on `@design-system/overlays`, `tree` adds `forms` for its inline rename input and `overlays` for the tree-select panel, and `data` adds `tree` for the shared hierarchy core used by tree tables and grouped tables.
- `@design-system/pickers` and `@design-system/pipes` also depend on `@date-service/date-service` for date parsing, arithmetic, formatting, and template date formatting.
- `@design-system/styles` is framework-agnostic and consumed through Sass include paths rather than TypeScript imports, so it does not alter the runtime dependency graph or Module Federation shared config.
- Widget composition layers such as `@widget-kit/<domain>` (grid, chart, chat, and instrument families) and `@widget-frame/widget-frame` consume these packages without changing the design system dependency direction; see [shared-widget-components.md](./shared-widget-components.md) for widget-kit registration and placement.
- Chat UI composition follows the same split: generic primitives (`ds-message-bubble`, `ds-typing-indicator`, `ds-composer`, `ds-chip`, `ds-citation-chip`, `ds-avatar`, `ds-banner`, `ds-expansion-panel`) stay in the design system, while the message list, thinking disclosure, source list, message actions, markdown rendering, conversation list, and attachment list live in `@widget-kit/chat`.

## Choosing tabs, buttons, and toggles

Choose controls by navigation and state intent rather than appearance:

- Use `ds-tabs` for peer content destinations or page-level sections that switch the main content region, where the selection is navigational and usually route-addressable or shell-tab state, such as the shell tabs and the Apps page Directory and My apps views.
- Use `ds-button-toggle-group` for a short, mutually exclusive local mode or presentation choice inside one widget or toolbar where the destination does not change and the state is component-local, such as the Grid Demo editable and server-paged grid modes.
- Use `ds-select` for a long local mode list inside a widget toolbar where a segmented group would wrap or overflow at narrow widths, such as the Chart Demo chart type selector, as well as for form fields and filters that narrow a collection.
- Use `ds-button` for commands and actions such as Edit, Cancel, Send, New app, Clear filters, or Browse apps, or for an independent toggle with `pressed`.
- Use filter controls (`ds-chip-list`, `ds-select`, `ds-input`) to narrow a collection or data set rather than to switch between a short set of views.

Do not use buttons as a segmented navigation control or restyle buttons to look like tabs.
See the [navigation component docs](../libs/design-system/navigation/docs/design-system-components-navigation.md), [form control docs](../libs/design-system/forms/docs/design-system-components-forms-controls.md), and [button docs](../libs/design-system/ui/docs/design-system-components.md).

## Mobile and touch

Components support mobile and coarse-pointer input through shared tokens, Sass helpers, and responsive utilities; see [ADR 0006](./adr/0006-showcase-shell-workbench-and-mobile.md) and [mobile-instructions.md](../.github/instructions/mobile-instructions.md).

- Density token scales define `--ds-touch-target-min` (`44px`) and `--ds-form-font-size-min` (`16px`) so touch targets and text-entry sizes stay consistent across themes and densities.
- `@design-system/styles` provides `pointer-coarse`, `hover-capable`, `touch-target`, `touch-target-square`, `touch-hit-area`, `form-text-size`, and safe-area helpers.
- `@design-system/tokens` exports `DS_BREAKPOINTS`, `dsBreakpointDownQuery`, and `dsBreakpointUpQuery`; `@design-system/ui` exposes `DsMediaQueryService` for signal-based responsive logic.
- Overlays stay viewport-capped and scrollable, dialogs become bottom sheets below `sm`, and hover-only styling is gated behind `hover: hover`.
- Showcase switches to a compact workbench below `lg` with a drawer sidebar, stacked full-width widgets, a docked widget menu, and move up and down reorder controls.

## Quick start

Include the static token stylesheet in the application `styles` array.
Applications built with Rspack pass it in the options given to `createConfig` in `rspack.config.ts`, for example `../../libs/design-system/tokens/tokens.css` from `apps/showcase/rspack.config.ts`.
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

- [design-system-tokens.md](../libs/design-system/tokens/docs/design-system-tokens.md) - token source files, CSS generation, density, component sizing, runtime theming.
- [design-system-styles.md](../libs/design-system/styles/docs/design-system-styles.md) - shared Sass mixins, functions, breakpoints, base reset, include path setup.
- [styling.md](./styling.md) - styling layers, primitive selection, styling validation.
- [design-system-components.md](../libs/design-system/ui/docs/design-system-components.md) - shared component conventions and the foundational `@design-system/ui` primitives.
- [design-system-development.md](./design-system-development.md) - folder conventions, token and component workflows, Storybook, dependency boundaries, release configuration, checks.
- [design-system-packages.md](./workspace-projects/design-system-packages.md) - project names, locations, key paths, generation commands, build outputs.
- [storybook.md](./storybook.md) - workspace Storybook catalog, docs addon, global autodocs, Actions, widget storybook folders, validation.
- [shared-widget-components.md](./shared-widget-components.md) - placement, dependency rules, library layout, service integration, promotion for components shared by multiple widgets.

## Showcase application

`apps/showcase` is the Angular Module Federation host application built from the design system packages, shared widget libraries, and widget remotes.
It verifies the design system end to end: the top `ds-tab-bar` shell, token library, light and dark mode, and density switches, the Apps Directory and My apps views, admin app and workspace management, simulated OAuth roles and capabilities, the Gridster2 workspace grid with keep-alive widgets, the compact mobile workbench, and runtime loading of widget remotes through the manifest and the shared runtime in `tools/module-federation/shared.ts`.
Every widget consumes semantic tokens and updates immediately when the token library, color scheme, or density changes, including widgets loaded from widget remotes.

See [apps/showcase/docs/index.md](../apps/showcase/docs/index.md) for the shell, apps, auth, state, workspace, and mobile documentation, including [module-federation.md](../apps/showcase/docs/module-federation.md).
Run showcase locally with `npx nx run local-backend:serve`, `npx nx run local-widget-host:serve`, `npx nx run showcase:local`, and `npx nx run local-widget-host:serve-widgets`; see [workspace-commands.md](./workspace-commands.md) for the full command list.
