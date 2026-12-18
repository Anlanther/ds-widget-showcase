# Widget Library Generator

`@workspace/widget-plugin:widget-library` scaffolds a showcase widget library under `libs/widgets/<widget-name>`.

## Usage

```sh
npx nx g @workspace/widget-plugin:widget-library notes-widget
npx nx g @workspace/widget-plugin:widget-library notes
```

The generator appends `-widget` when the name does not already end with it.

## Generated output

- `libs/widgets/<widget-name>/` with `project.json`, `package.json`, `ng-package.json`, tsconfig files, `README.md`, and `docs/index.md`.
- `src/index.ts` exporting the component, models, and constants.
- `src/lib/components/<widget-name>.{ts,html,scss}` using the shared card header inputs.
- `src/lib/models/<base-name>.model.ts` and `src/lib/constants/<base-name>.constants.ts`.
- A `@widgets/<widget-name>` path alias in `tsconfig.base.json`.
- The Nx project in the lint and build lists in `.github/workflows/ci.yml`.

## Follow-up

- Edit `package.json` and `ng-package.json` when the widget imports design system packages beyond `@design-system/ui`.
- Update workspace and package docs with `doc-manager`, and register the widget in the showcase workbench.
