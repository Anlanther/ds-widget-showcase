# @design-system/ui

Standalone, signal-based Angular components driven by configurable design tokens and a three-step density scale (`sm` = 16px, `md` = 24px, `lg` = 32px).

## Packages

- `@design-system/tokens` provides the framework-agnostic token source, generated CSS variables, density scales, and types.
- `@design-system/icons` provides icon definitions and the built-in icon registry.
- `@design-system/ui` provides Angular providers, services, directives, and components.
- Secondary entry points: `@design-system/ui/forms`, `@design-system/ui/overlays`, and `@design-system/ui/layout`.

## Setup

Include the static token stylesheet in your application build styles, for example `libs/design-system/tokens/tokens.css` in the workspace or `@design-system/tokens/tokens.css` when installed from npm.

Provide the design system in your application config and optionally override tokens, density scales, or icons.

```ts
import { provideDesignSystem } from "@design-system/ui";

export const appConfig: ApplicationConfig = {
    providers: [
        provideDesignSystem({
            density: "md",
            tokens: {
                colors: { primary: "#0f766e" },
            },
        }),
    ],
};
```

## Imports

```ts
import { DsButton, DsCard } from "@design-system/ui";
import { DsInput, DsToggle } from "@design-system/ui/forms";
import { DsDivider } from "@design-system/ui/layout";
import { DsMenu } from "@design-system/ui/overlays";
```

## Density

Set the default density at the top level with `provideDesignSystem`, scope it to a subtree with `[dsDensity]`, or override a single component with its `size` input.

```html
<div [dsDensity]="'sm'">
    <ds-button>Compact button</ds-button>
    <ds-button size="lg">Large override</ds-button>
</div>
```

Full documentation lives in the workspace:

- [Overview](../../../docs/design-system.md)
- [Tokens and density](../../../docs/design-system-tokens.md)
- [Components](../../../docs/design-system-components.md)
- [Development](../../../docs/design-system-development.md)
