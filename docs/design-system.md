# Design System

The design system is split into framework-agnostic token and icon packages plus multiple Angular component packages grouped by domain.
Tokens and icons have no Angular dependency, so non-Angular consumers and tooling can use the same contract.
Each Angular component family has its own Nx library, package, build target, and release entry so separate teams can contribute and ship without sharing one large component library.
The design system is product-agnostic; components that carry widget-domain models, API calls, or workbench behavior belong in `@widget-kit/<domain>` or `@widget-frame/widget-frame`, not in these packages; see [shared-widget-components.md](./shared-widget-components.md).

## Packages

| Package                     | Location                        | Responsibility                                                                                                                                                                                 |
| --------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@design-system/tokens`     | `libs/design-system/tokens`     | Named token libraries (`indigo-slate`, `amber-sand`, `sage-mist`) with light and dark palettes, shared density scales, generated defaults and static CSS, token types, runtime CSS generation. |
| `@design-system/styles`     | `libs/design-system/styles`     | Framework-agnostic SCSS mixins, functions, breakpoints, and base reset helpers that emit semantic `--ds-*` custom properties.                                                                  |
| `@design-system/icons`      | `libs/design-system/icons`      | Icon definition types, built-in SVG icon registry, and fallback icon name.                                                                                                                     |
| `@design-system/ui`         | `libs/design-system/ui`         | Angular provider, service, density directive, and foundational standalone primitives including `ds-icon-tile`, `ds-empty-state`, `ds-banner`, and `ds-page-header`.                            |
| `@design-system/navigation` | `libs/design-system/navigation` | Navigation lists with collapsed mode, tabs, tab bars, lists, and steppers.                                                                                                                     |
| `@design-system/forms`      | `libs/design-system/forms`      | Form controls, inputs, and `ControlValueAccessor` components.                                                                                                                                  |
| `@design-system/overlays`   | `libs/design-system/overlays`   | Menus, dialogs, bottom sheets, snackbars, tooltips, and shared overlay infrastructure.                                                                                                         |
| `@design-system/layout`     | `libs/design-system/layout`     | Stack, inline, divider, toolbar, grid list with numeric gutters, and sidenav primitives.                                                                                                       |
| `@design-system/data`       | `libs/design-system/data`       | Sort headers, tables, cell template directives, and paginators.                                                                                                                                |
| `@design-system/disclosure` | `libs/design-system/disclosure` | Accordions and expansion panels.                                                                                                                                                               |
| `@design-system/pickers`    | `libs/design-system/pickers`    | Date and time pickers.                                                                                                                                                                         |

Dependency direction is enforced with Nx tags and `@nx/enforce-module-boundaries`.

```mermaid
graph TD
  apps["applications"] --> forms["@design-system/forms"]
  apps --> pickers["@design-system/pickers"]
  forms --> overlays["@design-system/overlays"]
  pickers --> overlays
  overlays --> navigation["@design-system/navigation"]
  navigation --> ui["@design-system/ui"]
  data["@design-system/data"] --> ui
  disclosure["@design-system/disclosure"] --> ui
  ui --> tokens["@design-system/tokens"]
  ui --> icons["@design-system/icons"]
```

`@design-system/layout` depends only on `@design-system/tokens`.
All other component packages depend on `@design-system/ui`, which re-exports the token and icon packages.
`@design-system/styles` is framework-agnostic and consumed through Sass include paths rather than TypeScript imports, so it does not alter the runtime dependency graph or Module Federation shared config.
`@design-system/pickers` also depends on `@date-service/date-service` for date parsing, arithmetic, and formatting.
Widget composition layers such as `@widget-kit/<domain>` and `@widget-frame/widget-frame` consume these packages without changing the design system dependency direction.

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
import { DsTabs, DsNavList } from "@design-system/navigation";
```

## Documentation map

- [design-system-tokens.md](../libs/design-system/tokens/docs/design-system-tokens.md) covers token source files, CSS generation, density, component sizing, and runtime theming.
- [design-system-styles.md](../libs/design-system/styles/docs/design-system-styles.md) covers shared Sass mixins, functions, breakpoints, base reset, and include path setup.
- [styling.md](./styling.md) covers styling layers, primitive selection, and styling validation.
- [design-system-components.md](../libs/design-system/ui/docs/design-system-components.md) covers shared component conventions and the foundational `@design-system/ui` primitives.
- [design-system-development.md](./design-system-development.md) covers workspace layout, token and component workflows, Storybook, boundary rules, release configuration, and checks.
- [shared-widget-components.md](./shared-widget-components.md) covers placement, dependency rules, library layout, service integration, and promotion for components shared by multiple widgets.

## Showcase application

`apps/showcase` is an Angular application built exclusively from the design system packages.
It demonstrates the design system at work:

- A top `ds-tab-bar` has left-aligned brand and tabs plus right-aligned utility actions.
- The right-side palette icon opens a `ds-menu` that switches between the `indigo-slate`, `amber-sand`, and `sage-mist` token libraries.
- The right-side sun/moon icon toggles light and dark mode for the active token library and remembers the choice.
- The right-side user icon opens a `ds-menu` with `Small` (16px), `Normal` (24px), and `Large` (32px) component size settings.
- Selecting a size calls `DsDesignSystemService.setDensity()` and updates `data-ds-density` on the document root, so the top tab bar, menus, sidebar, and widgets scale together.
- Each tab exposes multiple workspaces in a left `ds-nav-list`.
- Each workspace renders multiple widgets built with widget frames and design system components such as inputs, toggles, progress bars, badges, avatars, buttons, icons, and menus.
- Workspaces host the messaging widgets `send-message`, `receive-message`, and `message-logger`, which also demonstrate components, forms, and token-driven styling.
- Every widget consumes semantic tokens and updates immediately when the token library or color scheme changes.
- Each widget is an independently deployable Module Federation remote under `apps/widgets/<widget-name>` that exposes `./Widget` and widget-level `./Metadata`; showcase loads remotes and metadata at runtime through `apps/showcase/public/module-federation.manifest.json` and the shared Angular and design system singleton runtime in `tools/module-federation/shared.ts`.
- A floating, movable widget menu indexes discovered widget metadata by description, type, category, and tags, and adds widgets to the active workspace.

See [apps/showcase/docs/index.md](../apps/showcase/docs/index.md) for showcase-specific documentation, including [module-federation.md](../apps/showcase/docs/module-federation.md).
Run the showcase host with its widget remotes, for example `npx nx run-many -t serve -p showcase widgets-send-message`.
