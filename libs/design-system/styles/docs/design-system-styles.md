# Design System Styles

`@design-system/styles` is the framework-agnostic Sass layer for the design system.
It owns reusable SCSS mixins, functions, breakpoint helpers, and the shared base reset.
All helpers emit semantic `--ds-*` custom properties from `@design-system/tokens` and never duplicate token values, so runtime themes, light and dark schemes, and density changes keep working.

## Package layout

- `scss/_index.scss` forwards the public API.
- `scss/_focus.scss` provides focus ring mixins.
- `scss/_typography.scss` provides heading, text, label, eyebrow, and truncation mixins.
- `scss/_surface.scss` provides the shared surface recipe.
- `scss/_tone.scss` provides the tone token map, tone surface mixins, and tone variant generator.
- `scss/_layout.scss` provides stack, inline, button reset, and interactive item mixins.
- `scss/_motion.scss` provides token-driven transitions with reduced-motion handling.
- `scss/_density.scss` provides the `size($multiplier)` function.
- `scss/_breakpoints.scss` provides the shared breakpoint map, breakpoint and container-query mixins, and `pointer-coarse` and `hover-capable` media mixins.
- `scss/_interaction.scss` provides touch target, touch hit-area, and mobile form text mixins.
- `scss/_viewport.scss` provides safe-area offset and padding mixins.
- `scss/_a11y.scss` provides visually hidden helpers.
- `scss/_base.scss` provides the shared global base reset, including `text-size-adjust`.

The package has no JavaScript runtime entry point and is not registered in Module Federation shared config.

## Consuming the styles API

In this workspace, configure the Sass include path to `libs/design-system/styles/scss`:

- Rspack applications set `stylePreprocessorOptions.includePaths` in `rspack.config.ts`, resolved relative to the app root.
- Angular component packages set `lib.styleIncludePaths` in `ng-package.json`, resolved relative to the package root.

Then load the entry point in a stylesheet:

```scss
@use "index" as ds;

.widget-card {
    @include ds.surface();
    @include ds.transition(border-color, box-shadow, background-color);
    padding: var(--ds-card-padding);
}

.widget-card__title {
    @include ds.heading-lg();
    @include ds.truncate();
}
```

For an installed package, resolve `@design-system/styles/scss` through the package `sass` export condition or add `node_modules/@design-system/styles/scss` to the Sass include paths.

Global application stylesheets include the shared base reset instead of repeating the reset:

```scss
@use "index" as ds;

@include ds.base-reset;
```

## Public helpers

| Helper                                                                                                   | Purpose                                                                                                                                                |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `focus-ring($offset, $shadow)`                                                                           | Focus outline, offset, and optional focus shadow using focus tokens.                                                                                   |
| `focus-visible($offset, $shadow)`                                                                        | Wraps `focus-ring` in a `:focus-visible` selector.                                                                                                     |
| `heading-2xl`, `heading-xl`, `heading-lg`, `heading-md`, `heading($size)`                                | Semantic heading typography with token sizes, weights, spacing, and line height.                                                                       |
| `body-text($size, $color)`, `muted-text($size)`, `subtle-text($size)`                                    | Body and secondary text typography with token colors and line heights.                                                                                 |
| `label-text`, `eyebrow`, `truncate`                                                                      | Label weight, uppercase section label, and single-line truncation helpers.                                                                             |
| `surface($background, $radius, $shadow, $border)`                                                        | Shared bordered surface recipe. Pass `null` to `$shadow` or `$border` to omit them.                                                                    |
| `tone-surface($tone, $border)`, `tone-variants($selector, $tones, $outline)`, `tone-token($tone, $slot)` | Tone token lookup and tone surface generation for `primary`, `accent`, `success`, `warning`, `danger`, `info`, and `neutral`, plus optional `outline`. |
| `stack($gap, $align)`, `inline($gap, $align, $justify, $wrap)`                                           | Compile-time flex layout helpers. Prefer `ds-stack` and `ds-inline` components in templates.                                                           |
| `reset-button`, `interactive-item($radius)`                                                              | Button reset and interactive list row base styles.                                                                                                     |
| `transition($properties...)`, `reduced-motion`                                                           | Token-driven transition declarations with automatic reduced-motion fallback, and a reduced-motion wrapper.                                             |
| `size($multiplier)`                                                                                      | Density-relative dimension calculation based on `--ds-size-base`.                                                                                      |
| `breakpoint-down($name)`, `breakpoint-up($name)`                                                         | Shared media query mixins for `sm` 520px, `md` 720px, and `lg` 900px breakpoints.                                                                      |
| `container-query-down($container, $name)`, `container-query-up($container, $name)`                       | Named container-query mixins using the same shared breakpoint values, so widgets and cards can respond to their own container width.                   |
| `pointer-coarse`, `hover-capable`                                                                        | Shared media query mixins for touch pointers and hover-capable pointers.                                                                               |
| `touch-target`, `touch-target-square`, `touch-hit-area`                                                  | Coarse-pointer minimum height, square minimum size, and centered invisible hit area using `--ds-touch-target-min`.                                     |
| `form-text-size`                                                                                         | Minimum text-entry font size using `--ds-form-font-size-min` on coarse pointers and below `sm`.                                                        |
| `safe-area-offset($side, $base)`, `safe-area-padding-bottom($base)`, `safe-area-padding-top($base)`      | Safe-area-aware offsets and padding using `env(safe-area-inset-*)`.                                                                                    |
| `visually-hidden`                                                                                        | Accessible visually hidden content helper.                                                                                                             |
| `base-reset`                                                                                             | Shared global reset for documents, box sizing, form control fonts, text-size adjustment, and selection colors.                                         |

## Rules

- Use `@use` and `@forward` only. Do not use `@import` or `@extend`.
- Keep runtime theming in CSS custom properties. Do not copy token values into Sass variables or maps.
- Use mixins for small repeated declarations and design-system components or primitives for shared markup and output CSS.
- Add a new mixin only when it is reused or encodes a design-system rule; otherwise keep the style local to the component or feature.
- Do not hardcode colors, fonts, radii, shadows, or design spacing. Extend `@design-system/tokens` when a new shared value is required.
- Use categorical accent tokens (`--ds-accent-color-<key>`) for identity accents such as card accent lines and reserve semantic status tones (`success`, `warning`, `danger`, `info`) for status meaning.
- Use `var(--ds-accent-width)` for accent lines and similar indicators instead of hardcoded widths; do not use it for progress or slider tracks.
- Use `pointer-coarse` and `hover-capable` instead of raw pointer or hover media queries, and use the touch target and form text mixins instead of fixed mobile dimensions.
- Use the safe-area helpers and `100dvh` with an `@supports` fallback for full-height or bottom-anchored surfaces.

## Validation

Run the styles build and workspace checks:

```sh
npx nx build design-system-styles
npm run lint:styles
npx nx run-many -t lint
npx nx run-many -t build --skip-nx-cache
```

When changing helpers used by components, verify the affected component in Storybook and in showcase with the relevant widget remotes at `sm`, `md`, and `lg` density, in every token library, and in light and dark color schemes. For mobile or touch changes, also verify Storybook mobile viewports and the mobile Playwright specs on coarse-pointer emulation.
