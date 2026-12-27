# @design-system/tokens

Framework-agnostic design tokens for the design system, packaged as three named token libraries: `indigo-slate` (default), `amber-sand`, and `sage-mist`.

- `themes/*.json` are the sources of truth for each token library's light and dark theme values, including light and dark accent palettes.
- `density.json` is the shared source of truth for density values including `accentWidth`.
- `tokens.css` contains generated static CSS custom properties for `:root`, every `[data-ds-theme='<id>']` selector, accent palette entries, light and dark color scheme selectors, and every density selector.
- `base.css` contains only the generated `:root` defaults and `[data-ds-color-scheme]` fallbacks.
- `themes/<id>.css` contains the generated light and dark blocks for one token library plus the density blocks.
- The TypeScript entry point exports token types, token library definitions, deep-frozen default values, and `generateDesignSystemCss` for runtime overrides that can replace or add token values.

## Scripts

In the workspace, regenerate artifacts after editing a token library or `density.json`:

```sh
npx nx run design-system-tokens:generate
```

Verify generated files are current:

```sh
npx nx run design-system-tokens:check-generated
```

## Usage

Include the static stylesheet once in an application.
In this workspace, applications built with Rspack pass it in the `styles` option of `createConfig` in `rspack.config.ts`.
For an installed package, use `node_modules/@design-system/tokens/tokens.css`.
To ship only the token libraries an application can switch between, include `base.css` followed by the needed `themes/<id>.css` files (load `base.css` first):

```ts
export default createConfig({
    options: {
        styles: [
            "../../libs/design-system/tokens/base.css",
            "../../libs/design-system/tokens/themes/indigo-slate.css",
            "./src/styles.scss",
        ],
    },
});
```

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

Select a token library through `provideDesignSystem({ theme: "amber-sand" })` from `@design-system/ui` or at runtime with `DsDesignSystemService.setTheme()`.
Select light or dark mode through `provideDesignSystem({ colorScheme: "dark" })` or at runtime with `DsDesignSystemService.setColorScheme()`.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.
