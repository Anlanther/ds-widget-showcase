# ADR 0004: Generate Token Artifacts from JSON Sources

## Status

Accepted

## Date

2026-12-18

## Scope

- `tokens`
- `tooling`

## Context

The token package hosts multiple named token libraries with light and dark palettes plus shared density scales.
Maintaining matching TypeScript token objects and static CSS by hand invites key drift, invalid dark overrides, and mismatched density scales.
The workspace needed one source of truth while still shipping first-paint CSS and typed TypeScript values.

## Decision

Treat `libs/design-system/tokens/themes/*.json` and `libs/design-system/tokens/density.json` as the token sources.
Generate `src/lib/generated/themes.ts` and `tokens.css` from those sources with `libs/design-system/tokens/scripts/generate.mjs`.
Commit the generated artifacts so builds and applications never need to run generation first.
Validate required theme sections, matching token keys across every token library, matching dark override keys, matching density scale keys, and non-empty colour token strings during generation.
Expose `design-system-tokens:generate` and `design-system-tokens:check-generated` targets and run the check in CI.
Do not hand-edit generated token files or static CSS.

## Alternatives considered

- **Hand-maintain TypeScript token objects and CSS** - rejected because parallel files drift and validation is manual.
- **Runtime-only CSS injection from JavaScript** - rejected because first paint would wait for JavaScript and could flash default styling.
- **Generate artifacts only during each consumer build** - rejected because every app and widget would need to run generation and could diverge.
- **Use a third-party token transformation pipeline** - rejected as unnecessary complexity for the current token shape and validation needs.

## Consequences

- Token changes require editing JSON sources and running `nx run design-system-tokens:generate`.
- CI fails when committed generated artifacts are stale.
- Every token library must define the same keys and matching dark overrides.
- The static stylesheet provides default first-paint CSS and selector blocks for every theme, scheme, and density.
- The tokens package build copies `tokens.css`, `density.json`, and theme sources into output.

## References

- [design-system-tokens.md](../../libs/design-system/tokens/docs/design-system-tokens.md)
- [design-system-development.md](../design-system-development.md)
- `libs/design-system/tokens/scripts/generate.mjs`
- `.github/workflows/ci.yml`
