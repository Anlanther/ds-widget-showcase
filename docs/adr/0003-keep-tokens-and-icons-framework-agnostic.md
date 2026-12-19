# ADR 0003: Keep Tokens and Icons Framework-Agnostic

## Status

Accepted

## Date

2026-12-18

## Scope

- `tokens`
- `icons`
- `design-system`

## Context

The design system must be consumable outside Angular, including static CSS, non-Angular tooling, and future UI frameworks.
Tokens and icons are low-level contracts that do not need Angular decorators, dependency injection, or components.
The workspace debate centered on whether these packages should live inside the Angular core package or stay independent.

## Decision

Keep `@design-system/tokens` and `@design-system/icons` framework-agnostic with no Angular dependency.
Tokens own JSON sources, generated TypeScript definitions, and static CSS custom properties.
Icons own icon definition types and the built-in SVG icon registry.
`@design-system/ui` re-exports both contracts and owns the Angular service, provider, density directive, and components that consume them.
Do not add Angular or UI imports to the tokens or icons packages.

## Alternatives considered

- **Bundle tokens and icons inside `@design-system/ui`** - rejected because non-Angular consumers could not use the contract without pulling in Angular.
- **Make tokens Angular-only services** - rejected because static CSS and tooling need the same token keys without runtime dependency injection.
- **Have each consumer framework own its own token definitions** - rejected because contracts would drift across frameworks.
- **Generate framework adapters for each stack now** - rejected because no second consumer exists yet and adapters can be added later on top of the agnostic contract.

## Consequences

- Tokens and icons can be published and consumed independently of Angular.
- Nx boundary tags restrict tokens and icons to depend only on their own types.
- Static token CSS can paint before JavaScript boots.
- Angular-specific behavior stays in `@design-system/ui`, which re-exports the agnostic contracts.

## References

- [design-system.md](../design-system.md)
- [design-system-development.md](../design-system-development.md)
- [design-system-tokens.md](../../libs/design-system/tokens/docs/design-system-tokens.md)
- [libs/design-system/ui/docs/design-system-components.md](../../libs/design-system/ui/docs/design-system-components.md)
