# Local Registry

The workspace includes a local Verdaccio registry so libraries can be built, published, and consumed locally before release.

## Configuration

- Root `project.json` defines the `local-registry` target using the `@nx/js:verdaccio` executor on port `4873`.
- `.verdaccio/config.yml` configures Verdaccio with storage in `tmp/local-registry/storage`.
- The registry proxies unknown packages to `https://registry.npmjs.org/`.
- The configuration signs API JWT tokens, which Verdaccio 7 and later require to accept the placeholder npm auth token set by Nx.

## Starting the registry

```sh
npx nx run local-registry
```

The registry then serves packages at `http://localhost:4873`.

## Publishing the design system packages

The design system is published as three packages in a fixed Nx release group:

- `design-system-tokens` publishes `@design-system/tokens` from `dist/libs/design-system/tokens`.
- `design-system-icons` publishes `@design-system/icons` from `dist/libs/design-system/icons`.
- `design-system` publishes `@design-system/ui` from `dist/libs/design-system/ui`, including the `forms`, `overlays`, and `layout` secondary entry points.

Each project defines an `nx-release-publish` target with its package root set to `dist/{projectRoot}`.
Its release versioning is configured in the project `project.json` and reads the current version from git tags, falling back to the version on disk.
The `nx.json` release configuration defines the `design-system` fixed group and runs `npx nx run-many -t build` as the pre-version command.

Build the design system packages before publishing:

```sh
npx nx run-many -t build -p design-system-tokens,design-system-icons,design-system
```

## Publishing other libraries

`date-service` publishes `@date-service/date-service` from `dist/libs/date-service`.
Build it with:

```sh
npx nx build date-service
```
