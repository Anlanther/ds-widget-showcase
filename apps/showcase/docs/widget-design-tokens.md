# Configuring Widget Design Tokens

Showcase widgets do not own separate design token files.
Every widget consumes the shared semantic tokens from `@design-system/tokens`, so token changes apply across all widgets without editing widget code.
For the token package contract, source layout, and generator rules, see [design-system-tokens.md](../../../libs/design-system/tokens/docs/design-system-tokens.md).

## Configuration layers

Use the narrowest layer that fits the change:

1. Change token values at the source in `libs/design-system/tokens` and regenerate the package artifacts.
2. Choose the default token library, color scheme, and density in `apps/showcase/src/app/app.config.ts`.
3. Apply runtime overrides or switch token libraries and color schemes through `DsDesignSystemService`.
4. Scope a token library, color scheme, or density to a subtree with `data-ds-theme`, `data-ds-color-scheme`, or `[dsDensity]`.
5. Consume `--ds-*` custom properties in widget SCSS and read live values through the service in widget TypeScript.

## Choose the default token library and density

`provideDesignSystem` configures the showcase globally.
The current application default is `indigo-slate` with light mode and `md` density from `provideDesignSystem()` in [app.config.ts](../src/app/app.config.ts); stored per-user preferences are loaded separately by `AuthService` through `DesignSystemPreferencesService.load()` after session validation.
Preference storage and runtime updates are described in [top-bar-controls.md](./top-bar-controls.md) and [state-management.md](./state-management.md).

```ts
import { provideDesignSystem } from "@design-system/ui";

export const appConfig: ApplicationConfig = {
    providers: [
        provideDesignSystem({
            theme: "ember-clay",
            colorScheme: "dark",
            density: "md",
            tokens: {
                colors: { primary: "#a16207", primaryHover: "#854d0e" },
                typography: { fontFamily: '"DM Sans", system-ui, sans-serif' },
            },
            densityScales: {
                md: { cardPadding: "20px" },
            },
            icons: {
                brand: { paths: ["M12 3l3 6 6 3-6 3-3 6-3-6-6-3 6-3 3-6Z"] },
            },
        }),
    ],
};
```

Valid `theme` values come from `DS_THEMES`: `indigo-slate`, `ember-clay`, and `teal-pine`.
`colorScheme` accepts `light` or `dark`.
`density` accepts `sm` (16px), `md` (24px), or `lg` (32px).
`tokens` and `densityScales` are deep partial overrides merged over the selected token library and color scheme.

## Switch or override at runtime

The showcase user menu in the top bar exposes token library items that route through `DesignSystemPreferencesService.setTheme()` and a checked `Dark mode` toggle item that stays open and routes through `DesignSystemPreferencesService.setColorScheme()`; the preference service updates `DsDesignSystemService` and persists the change.
For the complete top bar interaction flow, see [top-bar-controls.md](./top-bar-controls.md).
Use the service directly when a widget or feature needs runtime control.

```ts
import { inject } from "@angular/core";
import { DsDesignSystemService, DsThemeId } from "@design-system/ui";

export class ExampleComponent {
    private readonly designSystem = inject(DsDesignSystemService);

    switchTheme(theme: DsThemeId): void {
        this.designSystem.setTheme(theme);
    }

    toggleDarkMode(): void {
        this.designSystem.setColorScheme(
            this.designSystem.colorScheme() === "dark" ? "light" : "dark",
        );
    }

    overrideTokens(): void {
        this.designSystem.setThemeTokens({
            colors: { primary: "#0f766e" },
            accents: { brand: "#0f766e" },
        });
    }

    changeSize(): void {
        this.designSystem.setDensity("lg");
        this.designSystem.setDensityScale("lg", { cardPadding: "28px" });
    }
}
```

`setThemeTokens()` merges overrides into the active token library and color scheme and writes a runtime override stylesheet, `setDensity()` updates the root density, `setDensityScale()` overrides one density scale, and `reset()` returns to the defaults and removes runtime overrides.
Accent overrides through `setThemeTokens({ accents: { brand: "#0f766e" } })` can replace existing accent keys or add new palette keys; the runtime stylesheet emits validated `--ds-accent-color-<key>` properties so theme switches and dark mode keep working.
The service exposes read-only `theme`, `colorScheme`, `tokens`, `densityScales`, `icons`, and `density` signals; switching behavior and persistence for theme and color scheme are documented in [top-bar-controls.md](./top-bar-controls.md).

## Scope tokens to a subtree

The generated static CSS includes `[data-ds-theme='indigo-slate']`, `[data-ds-theme='ember-clay']`, and `[data-ds-theme='teal-pine']` blocks.
It also includes `[data-ds-color-scheme='light']` and `[data-ds-color-scheme='dark']` blocks plus combined theme and dark scheme selectors.
Setting `data-ds-theme` or `data-ds-color-scheme` on any subtree applies those tokens below it, including to remotely loaded widgets rendered inside that subtree.

```html
<section data-ds-theme="teal-pine">
    <app-remote-widget
        [type]="'send-message'"
        [widget]="widget"
        workspaceId="workspace-id"
        appId="builtin:interopability-test"
    />
</section>
```

Density scoping uses the `[dsDensity]` directive.

```html
<div [dsDensity]="'sm'">
    <app-remote-widget
        [type]="'receive-message'"
        [widget]="widget"
        workspaceId="workspace-id"
        appId="builtin:interopability-test"
    />
</div>
```

The workbench switches density through `DsDesignSystemService.setDensity()`, so the top tab bar, menus, and widgets all scale together.
See [top-bar-controls.md](./top-bar-controls.md) for the full density menu and scoping flow.

## Edit token values at the source

Theme values live in one JSON file per token library:

```text
libs/design-system/tokens/themes/indigo-slate.json
libs/design-system/tokens/themes/ember-clay.json
libs/design-system/tokens/themes/teal-pine.json
```

Shared dimension values live in:

```text
libs/design-system/tokens/density.json
```

Each theme file contains `label`, `description`, and a `theme` object with `colors`, `accents`, `typography`, `radius`, `shadow`, `motion`, and `zIndex`.
Each theme file also contains a `dark` object with `colors`, `accents`, and `shadow` overrides for dark mode.
All theme files must define the same token keys, and dark overrides must match the keys of their light counterparts.
The `accents` palette uses generic kebab-case color keys and emits `--ds-accent-color-<key>` custom properties; app categories map to these keys through [app-categories.json](../../../configuration/app-categories.json), and app cards fall back to the neutral accent for missing or unknown categories.
The density file contains matching keys for `sm`, `md`, and `lg`, including `accentWidth` for `--ds-accent-width`.

After editing token sources, regenerate and verify the committed artifacts:

```sh
npx nx run design-system-tokens:generate
npx nx run design-system-tokens:check-generated
```

Do not edit `libs/design-system/tokens/src/lib/generated/themes/` or `libs/design-system/tokens/tokens.css` by hand.
When adding a new token key, update the matching interface in `libs/design-system/tokens/src/lib/types.ts` as well.

## Consume tokens in widgets

Widget SCSS must use semantic CSS custom properties and `@design-system/styles` helpers only.
Do not hardcode colors, rgb values, fonts, radii, shadows, or design spacing.
Use `@use "index" as ds;` with the configured `libs/design-system/styles/scss` include path, and include `@include ds.base-reset;` once in the widget global stylesheet.

```scss
@use "index" as ds;

.surface-card {
    @include ds.surface($background: surface, $radius: md, $shadow: sm);
    padding: var(--ds-card-padding);
}
```

See [design-system-styles.md](../../../libs/design-system/styles/docs/design-system-styles.md) for the shared helper API and [styling.md](../../../docs/styling.md) for the styling rules.

Widget TypeScript can read live token values through the service, for example to derive chart or status colours in a widget.

```ts
import { computed, inject } from "@angular/core";
import { DsDesignSystemService, getDsTheme } from "@design-system/ui";

export class ExampleWidget {
    private readonly designSystem = inject(DsDesignSystemService);

    readonly activeTheme = computed(() =>
        getDsTheme(this.designSystem.theme()),
    );
    readonly colors = computed(() => this.designSystem.tokens().colors);
    readonly space4 = computed(
        () => this.designSystem.densityScales().md.space4,
    );
}
```

Widget `constants/` and `models/` folders are not a place to store design token values; that folder layout, widget metadata, and Module Federation packaging are owned by the `widget-manager` skill.
Widgets are rendered by the host at runtime with shared singleton Angular, `@interop/interop`, `@shared-state/shared-state`, and design system modules, so the host's `DsDesignSystemService` and CSS variables drive remote widget rendering.
Widget components use the single `host` input from `@shared-state/shared-state`, documented in [widget-contract.md](../../../libs/shared-state/docs/widget-contract.md).

## Validation

Run lint, build, and serve validation for the host and affected widget remotes as described in [module-federation-local.md](./module-federation-local.md) and the `widget-manager` skill.
In the running showcase, verify every affected widget at `sm`, `md`, and `lg` density, in both light and dark mode, and across all token libraries.
Confirm that colors, accents, typography, radii, shadows, and motion update when the token library or color scheme changes, including runtime accent overrides and neutral fallback for unknown accent keys.
Also verify that keyboard focus and accessible names remain intact.
