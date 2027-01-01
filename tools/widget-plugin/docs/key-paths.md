# Widget Plugin Key Paths

This document lists the key files, generator sources, tests, and docs for the local widget-library generator plugin.
Generator usage, registry validation, generated output, and follow-up steps live in [widget-library.md](./widget-library.md).

## widget-plugin

`widget-plugin` is the local Nx plugin in `tools/widget-plugin` that provides the `@workspace/widget-plugin:widget-library` generator.
The generator requires a registered `--project` and domain `--group`, validates the project registry, domain group registry and shared widget inventory, derives the grouped path, scaffolds a widget remote under `apps/widgets/<domain>/<widget-group>/<name>`, allocates the next free widget port from the inventory, writes a default experiment lifecycle record and writes remote configuration, standalone preview, persisted state scaffold, widget `storybook/` stories, mocks, and docs, ownership tags and documentation without editing host files; see [widget-library.md](./widget-library.md).
Create a widget remote with:

```sh
npx nx g @workspace/widget-plugin:widget-library notes --project showcase-examples --group data-display
npx nx run local-widget-host:sync-manifest
npx nx run projects:sync-codeowners
npx nx run projects:check
```

Key paths:

- `tools/widget-plugin/generators.json` - generator registration.
- `tools/widget-plugin/src/generators/widget-library/` - generator factory, schema, and file templates.
- `tools/widget-plugin/tests/widget-generator.test.mjs` - dry-run host-file regression and project validation tests.
- `tools/widget-plugin/project.json` - Nx project metadata, tags, and test target.
- `tools/widget-plugin/docs/widget-library.md` - usage, registry validation, generated output, and follow-up steps.
- `tsconfig.base.json` - defines the `@workspace/widget-plugin` path alias to `tools/widget-plugin/src/index.ts`.
