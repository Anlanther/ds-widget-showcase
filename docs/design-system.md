# Design System

The design system is split into framework-agnostic token and icon packages plus an Angular component package.
Tokens and icons have no Angular dependency, so non-Angular consumers and tooling can use the same contract.

## Packages

| Package                      | Location                         | Responsibility                                                                                                        |
| ---------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `@design-system/tokens`      | `libs/design-system/tokens`      | Token JSON source, generated TypeScript defaults and static CSS, density scales, token types, runtime CSS generation. |
| `@design-system/icons`       | `libs/design-system/icons`       | Icon definition types, built-in SVG icon registry, and fallback icon name.                                            |
| `@design-system/ui`          | `libs/design-system/ui`          | Angular provider, service, density directive, and standalone components.                                              |
| `@design-system/ui/forms`    | `libs/design-system/ui/forms`    | Secondary entry point for `ds-input` and `ds-toggle`.                                                                 |
| `@design-system/ui/overlays` | `libs/design-system/ui/overlays` | Secondary entry point for `ds-menu` and menu item types.                                                              |
| `@design-system/ui/layout`   | `libs/design-system/ui/layout`   | Secondary entry point for `ds-divider`.                                                                               |

Dependency direction is enforced with Nx tags and `@nx/enforce-module-boundaries`.

```text
@design-system/tokens       @design-system/icons
          ^                          ^
          |                          |
          +-------- @design-system/ui --------+
                     /forms | /overlays | /layout
                              ^
                              |
                        applications
```

## Quick start

Include the static token stylesheet in the application build styles.
In this workspace, use `libs/design-system/tokens/tokens.css`.
When the package is installed from npm, use `@design-system/tokens/tokens.css`.

```json
{
    "styles": [
        "libs/design-system/tokens/tokens.css",
        "apps/showcase/src/styles.scss"
    ]
}
```

Register the design system in the application configuration.
Configuration is optional; passing no overrides uses the static defaults.

```ts
import { provideDesignSystem } from "@design-system/ui";

export const appConfig: ApplicationConfig = {
    providers: [
        provideDesignSystem({
            density: "md",
            tokens: {
                colors: { primary: "#0f766e", primaryHover: "#115e59" },
            },
        }),
    ],
};
```

Import components from the narrowest entry point that contains them.

```ts
import { DsButton, DsCard } from "@design-system/ui";
import { DsInput, DsToggle } from "@design-system/ui/forms";
import { DsDivider } from "@design-system/ui/layout";
import { DsMenu, DsMenuItem } from "@design-system/ui/overlays";
```

## Documentation map

- [design-system-tokens.md](./design-system-tokens.md) covers token source files, CSS generation, density, component sizing, and runtime theming.
- [design-system-components.md](./design-system-components.md) covers component entry points, inputs, outputs, types, and interaction behavior.
- [design-system-development.md](./design-system-development.md) covers workspace layout, token and component workflows, Storybook, boundary rules, release configuration, and checks.

## Showcase application

`apps/showcase` is an Angular application built exclusively from the design system packages.
It demonstrates the design system at work:

- A top `ds-tab-bar` has left-aligned brand and tabs plus right-aligned utility actions.
- The right-side user icon opens a `ds-menu` with `Small` (16px), `Normal` (24px), and `Large` (32px) component size settings.
- Selecting a size updates `[dsDensity]` on the content area below the tab bar, so every component below the bar scales while the tab bar and menu stay fixed.
- Each tab exposes multiple workspaces in a left `ds-nav-list`.
- Each workspace renders multiple widgets built from cards, inputs, toggles, progress bars, badges, avatars, buttons, icons, and menus.

Run the showcase with `npx nx serve showcase`.
