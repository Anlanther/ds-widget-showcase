# @design-system/icons

Framework-agnostic, categorized SVG icon definitions for the design system.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

It exports `DsIconDefinition`, `DsIconRegistry`, `DsIconCategory`, `DS_ICON_CATEGORIES`, `DS_DEFAULT_ICONS`, `DS_FALLBACK_ICON_NAME`, and the `DsBuiltInIconName` type.
Icon names are passed to `ds-icon` from `@design-system/ui`, and applications can extend or replace the registry with `provideDesignSystem({ icons })` or `DsDesignSystemService.registerIcons`.
