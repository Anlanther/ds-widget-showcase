# Styles Package Reference

`@design-system/styles` is the framework-agnostic Sass authoring layer at `libs/design-system/styles`.
It contains no JavaScript runtime and no Angular dependency.
It references `--ds-*` custom properties from `@design-system/tokens` at runtime, so themes, color schemes, and density continue to work without rebuilding consumers.

## Package layout and publishing

- `project.json` defines Nx project `design-system-styles`, tags `scope:design-system` and `type:styles`, a cached asset-copy build target, `nx-release-publish`, and release manifest configuration.
- `package.json` exposes `./scss` and `./scss/*` with the `sass` export condition and lists `scss` in `files`.
- `scripts/build.mjs` copies `package.json` and `scss/` into `dist/libs/design-system/styles`.
- `nx.json` includes `design-system-styles` in the fixed `design-system` release group.
- `eslint.config.mjs` includes `type:styles` in the allowed dependencies for UI, widget library, widget remote, and app projects; see [dependency boundaries](../../../../docs/design-system-development.md#dependency-boundaries) for the canonical tag table.
- Do not add the package to `tools/module-federation/shared.ts`; it has no runtime module.
- Update `docs/design-system-development.md`, `docs/design-system.md`, `docs/workspace.md`, `docs/local-registry.md`, and the root `docs/index.md` when package files or layout change.

## Public entry point and include paths

`scss/_index.scss` forwards:

| Partial             | Helpers                                                                                                                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_focus.scss`       | `focus-ring($offset, $shadow)`, `focus-visible($offset, $shadow)`                                                                                                                              |
| `_typography.scss`  | `heading($size)`, `heading-2xl`, `heading-xl`, `heading-lg`, `heading-md`, `body-text($size, $color)`, `muted-text($size)`, `subtle-text($size)`, `label-text`, `eyebrow($weight)`, `truncate` |
| `_surface.scss`     | `surface($background, $radius, $shadow, $border)`                                                                                                                                              |
| `_tone.scss`        | `$tone-tokens`, `tone-token($tone, $slot)`, `tone-surface($tone, $border)`, `tone-variants($selector, $tones, $outline, $border)`, `host-tone-variants($tones, $outline, $border)`             |
| `_layout.scss`      | `stack($gap, $align)`, `inline($gap, $align, $justify, $wrap)`, `reset-button`, `interactive-item($radius)`                                                                                    |
| `_motion.scss`      | `transition($properties...)`, `reduced-motion`                                                                                                                                                 |
| `_density.scss`     | `size($multiplier)`                                                                                                                                                                            |
| `_breakpoints.scss` | `$breakpoints`, `breakpoint-down($name)`, `breakpoint-up($name)`, `pointer-coarse`, `hover-capable`                                                                                             |
| `_interaction.scss` | `touch-target`, `touch-target-square`, `touch-hit-area`, `form-text-size`                                                                                                                       |
| `_viewport.scss`    | `safe-area-offset($side, $base)`, `safe-area-padding-bottom($base)`, `safe-area-padding-top($base)`                                                                                              |
| `_a11y.scss`        | `visually-hidden`                                                                                                                                                                              |
| `_base.scss`        | `base-reset`                                                                                                                                                                                   |

Consume the package as:

```scss
@use "index" as ds;
```

The include path points to `libs/design-system/styles/scss` in workspace builds.
For published consumers, resolve `@design-system/styles/scss` through the `sass` export condition or add `node_modules/@design-system/styles/scss` to the Sass include paths.

## Adding or changing a helper

1. Check whether an existing helper or design-system component already covers the need.
2. Keep the helper token-driven and emit `var(--ds-*)` custom properties only.
3. Use `ds-`-free Sass names under the `ds` namespace, for example `@mixin focus-ring` is called as `ds.focus-ring`.
4. Place the helper in the matching partial and forward the partial or symbol through `_index.scss`.
5. Follow the Sass module system and avoid global `@extend` or deprecated `@import`.
6. Update `libs/design-system/styles/docs/design-system-styles.md` and the package reference tables.
7. Run `npx nx build design-system-styles`, `npm run lint:styles`, and build the affected consumers.
8. Verify the affected components in every token library, light and dark scheme, `sm`/`md`/`lg` density, and coarse-pointer mobile viewports where the helper affects interaction, form text, or viewport layout.

## Lint rules

`stylelint.config.mjs` enforces:

- no `@import` or `@extend`
- no hex, `rgb()`, `rgba()`, `hsl()`, or `hsla()` literals
- no `!important`, `::ng-deep`, or `/deep/`
- token-only `font-family`, `border-radius`, and `letter-spacing` values
- no duplicate properties or duplicate selectors

Run it with `npm run lint:styles`; CI runs the same script.
