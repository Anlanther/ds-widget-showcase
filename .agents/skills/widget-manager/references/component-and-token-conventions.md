# Component and Token Conventions

Use this when writing or reviewing widget component code, SCSS, or token usage.

## Component conventions

- Selector `app-<widget-name>`, class `<WidgetName>`, standalone with the default `OnPush` change detection.
- Use `.ts`, `.html`, and `.scss` files with relative `templateUrl` and `styleUrl`.
- Expose the shared header inputs `title`, `subtitle`, `icon`, `iconTone`, `badge`, and `badgeVariant`; add `preset` for data-driven widgets.
- Compose `ds-card`, `ds-card-header-action`, and `ds-card-footer` as the card shell.
- Prefer existing `@design-system/ui`, `@design-system/forms`, `@design-system/layout`, `@design-system/overlays`, `@design-system/navigation`, `@design-system/data`, `@design-system/disclosure`, and `@design-system/pickers` primitives over custom markup.
- Use signals, `computed()`, `input()`, `model()`, `output()`, and native control flow.
- Keep interactions accessible with accessible names, focus states, and keyboard behavior.

## Tokens and themes

- Style only with `--ds-*` semantic tokens from `@design-system/tokens`.
- Never hardcode colors, rgb values, fonts, radii, shadows, or design spacing in widget SCSS or TS.
- Widgets must render at `sm` 16px, `md` 24px, and `lg` 32px density.
- Widgets must respond correctly to every token library in `DS_THEMES` (`indigo-slate`, `amber-sand`, `sage-mist`) and both light and dark color schemes.
- Read live values from `DsDesignSystemService` or `getDsTheme()` when displaying token values; bind CSS variables for visual styling.
- Follow `design-system-component` for token override and theme verification rules.
