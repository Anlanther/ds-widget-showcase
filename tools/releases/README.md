# releases

Widget release descriptor, per-project environment pointer, immutable asset and deployed catalogue validation tooling.
It validates fixture releases under `configuration/releases`, pointers under `configuration/environments`, host compatibility from `configuration/host` and published assets under `dist/widgets-registry` through `npx nx run releases:check`.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npx nx run releases:check
npx nx run releases:test
node tools/releases/publish-release.mjs --descriptor configuration/releases/showcase-examples/showcase-examples-1.2.0.json
```
