# nx-angular-repo

Nx workspace for developing and publishing Angular libraries and applications, including `@design-system/tokens`, `@design-system/icons`, `@design-system/ui`, `@date-service/date-service`, and the `showcase` Angular app.
It is intended for developers working on the workspace packages.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm install
npx nx build design-system-tokens
npx nx build design-system-icons
npx nx build design-system
npx nx build date-service
npx nx build showcase
npx nx serve showcase
```
