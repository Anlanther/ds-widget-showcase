# @design-system/tokens

Framework-agnostic design tokens for the design system.

- `tokens.json` is the source of truth for theme and density values.
- `tokens.css` contains generated static CSS custom properties for `:root` and every density selector.
- The TypeScript entry point exports token types, deep-frozen default values, and `generateDesignSystemCss` for runtime overrides.

## Scripts

In the workspace, regenerate artifacts after editing `tokens.json`:

```sh
npx nx run design-system-tokens:generate
```

Verify generated files are current:

```sh
npx nx run design-system-tokens:check-generated
```

## Usage

Include the static stylesheet once in an application:

```json
{
    "styles": ["node_modules/@design-system/tokens/tokens.css"]
}
```

For runtime theming, use `provideDesignSystem` from `@design-system/ui` or `DsDesignSystemService`.

Full documentation lives in the workspace at [design-system-tokens.md](../../../docs/design-system-tokens.md).
