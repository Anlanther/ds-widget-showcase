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

The design system is published as separate packages in a fixed Nx release group:

- `design-system-tokens` publishes `@design-system/tokens` from `dist/libs/design-system/tokens`.
- `design-system-styles` publishes `@design-system/styles` from `dist/libs/design-system/styles`.
- `design-system-icons` publishes `@design-system/icons` from `dist/libs/design-system/icons`.
- `design-system` publishes `@design-system/ui` from `dist/libs/design-system/ui`.
- `design-system-navigation` publishes `@design-system/navigation` from `dist/libs/design-system/navigation`.
- `design-system-forms` publishes `@design-system/forms` from `dist/libs/design-system/forms`.
- `design-system-overlays` publishes `@design-system/overlays` from `dist/libs/design-system/overlays`.
- `design-system-layout` publishes `@design-system/layout` from `dist/libs/design-system/layout`.
- `design-system-data` publishes `@design-system/data` from `dist/libs/design-system/data`.
- `design-system-disclosure` publishes `@design-system/disclosure` from `dist/libs/design-system/disclosure`.
- `design-system-pickers` publishes `@design-system/pickers` from `dist/libs/design-system/pickers`.
- `design-system-pipes` publishes `@design-system/pipes` from `dist/libs/design-system/pipes`.
- `design-system-tree` publishes `@design-system/tree` from `dist/libs/design-system/tree`.

Each project defines an `nx-release-publish` target with its package root set to `dist/{projectRoot}`.
Its release versioning is configured in the project `project.json` and reads the current version from git tags, falling back to the version on disk.
The `nx.json` release configuration defines the `design-system` fixed group and runs `npx nx run-many -t build` as the pre-version command.

Build the design system packages before publishing:

```sh
npx nx run-many -t build -p design-system-tokens,design-system-styles,design-system-icons,design-system,design-system-navigation,design-system-forms,design-system-overlays,design-system-layout,design-system-data,design-system-disclosure,design-system-pickers,design-system-pipes,design-system-tree
```

## Publishing other libraries

`date-service` publishes `@date-service/date-service` from `dist/libs/date-service`.
Build it with:

```sh
npx nx build date-service
```

`order-service` publishes `@order-service/order-service` from `dist/libs/order-service`.
`chat-service` publishes `@chat-service/chat-service` from `dist/libs/chat-service`.
`instrument-service` publishes `@instrument-service/instrument-service` from `dist/libs/instrument-service`.
`research-service` publishes `@research-service/research-service` from `dist/libs/research-service`.
`portfolio-service` publishes `@portfolio-service/portfolio-service` from `dist/libs/portfolio-service`.
`user-directory-service` publishes `@user-directory-service/user-directory-service` from `dist/libs/user-directory-service`.
Build them with:

```sh
npx nx build order-service
npx nx build chat-service
npx nx build instrument-service
npx nx build research-service
npx nx build portfolio-service
npx nx build user-directory-service
```
