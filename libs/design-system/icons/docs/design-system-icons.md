# Design System Icons

`@design-system/icons` is the framework-agnostic icon package for the design system.
It owns the icon definition types, the categorized built-in SVG icon registry, and the fallback icon name.
It has no Angular dependency and depends only on `tslib`.

## Package layout

- `src/index.ts` is the public API entry point and re-exports `src/lib/icons.ts`.
- `src/lib/icons.ts` composes the category registries, publishes `DS_ICON_CATEGORIES` and `DS_DEFAULT_ICONS`, and defines the fallback icon name.
- `src/lib/icon-types.ts` defines `DsIconDefinition`, `DsIconRegistry`, and the internal freeze and duplicate-name helpers.
- `src/lib/categories/` contains one registry per functional category: `navigation.ts`, `actions.ts`, `status.ts`, `data.ts`, `collaboration.ts`, and `general.ts`.
- `docs/design-system-icons.md` is this document.

## Public API

| Export                  | Kind      | Purpose                                                                                |
| ----------------------- | --------- | -------------------------------------------------------------------------------------- |
| `DsIconDefinition`      | Interface | One icon definition: SVG path data plus optional `viewBox` and `filled` properties.    |
| `DsIconRegistry`        | Type      | Read-only map from icon name to `DsIconDefinition`.                                    |
| `DsBuiltInIconName`     | Type      | Union of the names defined in the composed built-in registry.                          |
| `DsIconCategory`        | Type      | Union of the built-in category IDs defined by `DS_ICON_CATEGORIES`.                    |
| `DS_ICON_CATEGORIES`    | Constant  | Deep-frozen map from category ID to the built-in registries in that category.          |
| `DS_DEFAULT_ICONS`      | Constant  | Deep-frozen built-in `DsIconRegistry` containing every icon from `DS_ICON_CATEGORIES`. |
| `DS_FALLBACK_ICON_NAME` | Constant  | Name of the fallback icon, `circle`, resolved when a requested icon is unknown.        |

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

## Built-in icon categories

The built-in registry defines 79 icons across six functional categories.
Categories describe intended UI and workflow usage for the built-in set:

| Category     | Purpose                                                  | Icons                                                                                                                                                                                                                                                                                                                                           |
| ------------ | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `navigation` | Orientation, menus, containers, and layout controls.     | `arrow-down`, `chevron-down`, `chevron-left`, `chevron-right`, `chevron-up`, `chevrons-left`, `chevrons-right`, `folder`, `globe`, `grid`, `home`, `layers`, `menu`, `more-horizontal`, `square`                                                                                                                                                |
| `actions`    | Commands, editing, toolbars, settings, and data actions. | `bold`, `check`, `copy`, `download`, `drag-handle`, `edit`, `external-link`, `eye`, `italic`, `link`, `list-bulleted`, `list-ordered`, `maximize`, `minimize`, `minus`, `paperclip`, `plus`, `quote`, `redo`, `refresh`, `remove-format`, `search`, `send`, `settings`, `sliders`, `strikethrough`, `trash`, `underline`, `undo`, `upload`, `x` |
| `status`     | State, feedback, security, favourites, and signals.      | `activity`, `alert-triangle`, `circle`, `heart`, `help-circle`, `info`, `lock`, `shield`, `star`, `star-filled`, `target`, `thumbs-down`, `thumbs-up`, `zap`                                                                                                                                                                                    |

`maximize` and `minimize` support resizable dialog controls.
| `data` | Data, analytics, reporting, and time-oriented workflows. | `calendar`, `chart`, `clock`, `database`, `file`, `inbox`, `tag`, `trend-down`, `trend-up` |
| `collaboration` | People, messaging, and notifications. | `bell`, `mail`, `message-square`, `user`, `users` |
| `general` | Appearance, assistant/AI, and developer-tool affordances. | `code`, `moon`, `palette`, `sparkles`, `sun` |

`DS_ICON_CATEGORIES` is the deep-frozen map of category ID to category registry.
`DS_DEFAULT_ICONS` merges every category registry and is deep-frozen to prevent consumers from mutating the shared default definitions.
`src/lib/icons.ts` guards against duplicate icon names across categories when the package is loaded.
Category metadata describes the built-in icons only; custom icons registered by applications remain plain `DsIconRegistry` entries.
`src/lib/icons.ts` and the files under `src/lib/categories/` are the canonical source for these names.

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
Custom icons do not appear in `DS_ICON_CATEGORIES`; that map describes the built-in icon set.
Prefer semantic icon names that are independent of a specific visual rendering.

## Adding an icon

1. Choose the matching functional category file under `libs/design-system/icons/src/lib/categories/`: `navigation`, `actions`, `status`, `data`, `collaboration`, or `general`.
2. Add the definition to that file's exported category registry.
3. Rely on `DsIconRegistry` typing, the `as const satisfies` check, the duplicate-name guard, and the deep-frozen `DS_DEFAULT_ICONS` export.
4. Keep built-in icons framework-agnostic and do not import Angular or UI code into this package.
5. Prefer semantic names independent of a specific visual rendering, and do not rename existing built-in icon keys.
6. Verify consumers that reference the new icon through `ds-icon` or `DsBuiltInIconName`, and confirm the icon appears in the `AllByCategory` Storybook story.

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

Verify each built-in icon appears in exactly one `DS_ICON_CATEGORIES` entry and that `DsBuiltInIconName` still resolves to the expected union.
The workspace has no unit test target for this package yet; verify rendering and category changes in Storybook and showcase using the affected icon names.
