# Design System Icons

`@design-system/icons` is the framework-agnostic icon package for the design system.
It owns the icon definition types, the built-in SVG icon registry, and the fallback icon name.
It has no Angular dependency and depends only on `tslib`.

## Package layout

- `src/index.ts` is the public API entry point and re-exports `src/lib/icons.ts`.
- `src/lib/icons.ts` defines the icon types, the built-in icon registry, and the fallback icon name.
- `docs/design-system-icons.md` is this document.

## Public API

| Export                  | Kind      | Purpose                                                                                   |
| ----------------------- | --------- | ----------------------------------------------------------------------------------------- |
| `DsIconDefinition`      | Interface | One icon definition: SVG path data plus optional `viewBox` and `filled` properties.       |
| `DsIconRegistry`        | Type      | Read-only map from icon name to `DsIconDefinition`.                                       |
| `DsBuiltInIconName`     | Type      | Union of the names defined in the built-in registry.                                      |
| `DS_DEFAULT_ICONS`      | Constant  | Deep-frozen built-in `DsIconRegistry` used as the default icon set.                       |
| `DS_FALLBACK_ICON_NAME` | Constant  | Name of the fallback icon, currently `circle`, resolved when a requested icon is unknown. |

## Icon definitions

Each definition contains a `paths` array of SVG path `d` strings and optional `viewBox` and `filled` properties:

```ts
import type { DsIconDefinition } from "@design-system/icons";

export const brand: DsIconDefinition = {
    viewBox: "0 0 24 24",
    paths: ["M12 3l3 6 6 3-6 3-3 6-3-6-6-3 6-3 3-6Z"],
};
```

- `paths` is required and read-only.
- `viewBox` is optional; `ds-icon` defaults it to `0 0 24 24`.
- `filled` defaults to stroked rendering; set it to `true` for icons that fill with the current text color instead of stroking.
- Every built-in icon is a 24x24 stroked definition except `drag-handle` and `star-filled`, which set `filled: true`.

## Built-in icons

The built-in registry defines the following names:

```text
activity, alert-triangle, bell, calendar, chart, check, chevron-down,
chevron-left, chevron-right, chevron-up, chevrons-left, chevrons-right,
circle, clock, code, database, download, drag-handle, edit, eye, file,
folder, grid, heart, help-circle, home, inbox, info, layers, lock, mail,
menu, minus, moon, more-horizontal, palette, plus, refresh, search, settings,
shield, sliders, sparkles, star, star-filled, sun, tag, target, trash,
trend-down, trend-up, upload, user, users, x, zap
```

`src/lib/icons.ts` is the canonical source for these names.
The registry is declared with `as const satisfies DsIconRegistry`, so `DsBuiltInIconName` stays in sync with the definitions.
`DS_DEFAULT_ICONS` is deep-frozen to prevent consumers from mutating the shared default definitions.

## Rendering with `ds-icon`

`ds-icon` from `@design-system/ui` renders an icon definition resolved through `DsDesignSystemService.getIcon`:

- `name` is required and accepts any string, including custom registered names.
- `size` accepts `xs`, `sm`, `md`, `lg`, `xl`, a number, or a CSS length. Leave it unset to inherit the density-driven `--ds-icon-size-md`.
- `color` sets the host text color; the SVG uses `currentColor`, so icons inherit text color by default.
- `label` exposes the icon as an image with `role="img"` and `aria-label`; without a label the icon is `aria-hidden="true"`.
- `strokeWidth` defaults to `1.75` and applies only to stroked icons.

When a requested name is not registered, `getIcon` warns once per name in development mode and returns the icon named by `DS_FALLBACK_ICON_NAME`.
If the fallback icon is not present in the active registry, `getIcon` returns `null` and `ds-icon` renders no SVG.

## Extending or replacing the registry

Applications can extend the default registry through `provideDesignSystem({ icons })`:

```ts
import { provideDesignSystem } from "@design-system/ui";

export const appConfig: ApplicationConfig = {
    providers: [
        provideDesignSystem({
            icons: {
                brand: { paths: ["M12 3l3 6 6 3-6 3-3 6-3-6-6-3 6-3 3-6Z"] },
            },
        }),
    ],
};
```

`provideDesignSystem({ icons })` merges the provided definitions over `DS_DEFAULT_ICONS`.
To add or replace icons at runtime, use `DsDesignSystemService.registerIcons(icons)`, which merges into the current registry and updates consumers reactively.
`DsDesignSystemService.configure({ icons })` resets the registry to `DS_DEFAULT_ICONS` merged with the configured icons, and `reset()` restores the default registry.
Prefer semantic icon names that are independent of a specific visual rendering.

## Adding an icon

1. Add the definition to the `ICONS` object in `libs/design-system/icons/src/lib/icons.ts`.
2. Provide a `paths` array and include `viewBox` or `filled` only when the icon needs a non-default value.
3. Rely on `DsIconRegistry` typing, the `as const satisfies` check, and the deep-frozen `DS_DEFAULT_ICONS` export.
4. Keep built-in icons framework-agnostic and do not import Angular or UI code into this package.
5. Verify consumers that reference the new icon through `ds-icon` or `DsBuiltInIconName`.

## Dependency and release

The Nx project is `design-system-icons` with tags `scope:design-system` and `type:icons`.
Its module boundary allows dependencies only on `type:icons` projects.
The package is built with `@nx/js:tsc` into `dist/libs/design-system/icons` and published as `@design-system/icons` as part of the fixed `design-system` release group.

## Validation

Run the icons build, lint, and workspace build checks:

```sh
npx nx build design-system-icons
npx nx run-many -t lint
npx nx run-many -t build --skip-nx-cache
```

The workspace has no unit test target for this package yet; verify rendering changes in Storybook and showcase using the affected icon names.
