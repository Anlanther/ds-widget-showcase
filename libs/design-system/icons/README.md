# @design-system/icons

Framework-agnostic SVG icon definitions for the design system.

It exports `DsIconDefinition`, `DsIconRegistry`, `DS_DEFAULT_ICONS`, `DS_FALLBACK_ICON_NAME`, and the `DsBuiltInIconName` type.
Icon names are passed to `ds-icon` from `@design-system/ui`, and applications can extend or replace the registry with `provideDesignSystem({ icons })` or `DsDesignSystemService.registerIcons`.

Full documentation lives in the workspace at [design-system-tokens.md](../../../docs/design-system-tokens.md) and [design-system-components.md](../../../docs/design-system-components.md).
