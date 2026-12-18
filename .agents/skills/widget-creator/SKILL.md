---
name: widget-creator
description: Creates, moves, and refactors showcase workbench widgets under apps/showcase. Covers per-widget folders with models and constants, token-driven styling across token libraries and densities, workbench registration, and validation. Use when adding, moving, or changing widgets in apps/showcase/src/app/features/workbench/widgets.
---

# Widget Creator

This skill owns showcase workbench widgets under `apps/showcase/src/app/features/workbench/widgets`.
Read `AGENTS.md` and `.github/instructions/angular-instructions.md` first.
Reusable design system primitives belong to `design-system-component`; docs and indexes belong to `doc-manager`.
Every path is relative to the project root.

## 1. Folder layout

Every widget gets its own folder with this structure:

```text
apps/showcase/src/app/features/workbench/widgets/<widget-name>/
  components/
    <widget-name>.ts
    <widget-name>.html
    <widget-name>.scss
  models/
    <thing>.model.ts
  constants/
    <thing>.constants.ts
```

- Do not leave widget files directly in the `widgets/` root or directly in a widget folder root.
- Keep `components/`, `models/`, and `constants/` populated for every widget.
- Put the widget component and any widget-local child components in `components/`.
- Put domain interfaces, types, and type guards in `models/`, one `.model.ts` file per concept.
- Put preset data, option arrays, defaults, message strings, and token key lists in `constants/`, one `.constants.ts` file per concern.
- Import models with relative paths `../models/...` and constants with `../constants/...`.
- Keep component files free of inline interfaces and large static data.

## 2. Component conventions

- Selector: `app-<widget-name>`; class: `<WidgetName>`; standalone with the default `OnPush` change detection.
- Use `.ts`, `.html`, and `.scss` files with relative `templateUrl` and `styleUrl`.
- Expose the shared header inputs `title`, `subtitle`, `icon`, `iconTone`, `badge`, and `badgeVariant`; add `preset` for data-driven widgets.
- Compose `ds-card`, `ds-card-header-action`, and `ds-card-footer` as the card shell.
- Prefer existing `@design-system/ui`, `@design-system/forms`, `@design-system/layout`, `@design-system/overlays`, `@design-system/navigation`, `@design-system/data`, `@design-system/disclosure`, and `@design-system/pickers` primitives over custom markup.
- Use signals, `computed()`, `input()`, `model()`, `output()`, and native control flow.
- Keep interactions accessible with accessible names, focus states, and keyboard behavior.

## 3. Tokens and themes

- Style only with `--ds-*` semantic tokens from `@design-system/tokens`.
- Never hardcode colors, rgb values, fonts, radii, shadows, or design spacing in widget SCSS or TS.
- Widgets must render at `sm` 16px, `md` 24px, and `lg` 32px density.
- Widgets must respond correctly to every token library in `DS_THEMES` (`indigo-slate`, `amber-sand`, `sage-mist`).
- Read live values from `DsDesignSystemService` or `getDsTheme()` when displaying token values; bind CSS variables for visual styling.
- Follow `design-system-component` for token override and theme verification rules.

## 4. Workbench registration

1. Add the kind to `WidgetKind` in `apps/showcase/src/app/features/workbench/workbench.data.ts`.
2. Add widget configs to the relevant workspace entries in `WORKSPACE_TABS`, including `preset` when the widget reads preset data.
3. Import the widget in `apps/showcase/src/app/features/workbench/workbench.ts` from `./widgets/<widget-name>/components/<widget-name>` and add it to the component `imports`.
4. Add a matching `@case ('<kind>')` block in `apps/showcase/src/app/features/workbench/workbench.html` passing title, subtitle, icon, iconTone, badge, badgeVariant, and preset where supported.
5. Remove unused imports and cases.

## 5. Validate

1. Lint and build:

    ```sh
    npx nx run-many -t lint -p showcase --skip-nx-cache
    npx nx run-many -t build -p design-system-tokens,design-system-icons,design-system,design-system-navigation,design-system-forms,design-system-overlays,design-system-layout,design-system-data,design-system-disclosure,design-system-pickers,showcase --skip-nx-cache
    ```

2. Run `npx nx serve showcase` and verify:
    - the widget renders in its workspace and preset
    - interactions and outputs work
    - layouts hold at `sm`, `md`, and `lg`
    - switching all token libraries updates colors, typography, radii, and shadows
    - keyboard focus and accessible names are intact
3. Update docs via `doc-manager` only when behavior or showcase coverage changes.
4. Confirm no widget files remain directly in the `widgets/` root or widget folder roots, and every widget has `components/`, `models/`, and `constants/` folders.

## 6. Report

- Widget folders and files added, moved, or changed.
- Models and constants extracted.
- Workbench registrations updated.
- Validation performed and any visual checks not run.
