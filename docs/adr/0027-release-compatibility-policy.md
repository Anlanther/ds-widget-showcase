# ADR 0027: Release Compatibility Policy

## Status

Accepted

## Date

2026-12-25

## Scope

- `releases`
- `showcase`
- `shared-state`
- `configuration`
- `tooling`

## Context

Widget remotes deploy independently of the showcase host, but compatibility was previously assumed from successful local builds and the `loaded-first` shared runtime strategy in `tools/module-federation/shared.ts`.
That strategy is a local preview convenience and does not prove that a remote supports a deployed host contract or that shared singleton versions match.
The platform architecture requires every artefact to publish a host-contract version range and shared-runtime requirements, and the catalogue to reject incompatible releases before activation.
Widget state schema versions also need to be recorded so rollback decisions account for migrations.
A compatibility policy must be enforced in data-only tooling without executing remote code.

## Decision

### Host contract and runtime profile

- Export `WIDGET_HOST_CONTRACT_VERSION` from `@shared-state/shared-state` as the current host widget contract version.
- Extend `WidgetMetadata` with `hostContractRange`, `requiredSingletons` and `stateSchemaVersion` alongside `publishes` and `subscribes`, and validate all optional fields in `isWidgetMetadata()` and the data-only widget metadata reader.
- Declare the fields in every widget metadata file and in generated metadata templates.
- Record the current host contract version, installed shared-runtime singleton versions and approved remote origins in `configuration/host/runtime-profile.json`.
- Require `projects:check` and `releases:check` to keep the runtime profile host contract version equal to `WIDGET_HOST_CONTRACT_VERSION`.

### Compatibility validation

- Validate widget release entries against the current widget inventory: widget type, container and owning project must match, and display metadata, capabilities, host contract, singleton requirements and state schema version must match the metadata source.
- Require an immutable remote-entry path `/releases/widgets/<project>/<widget>/<version>/remoteEntry.js` on an origin listed in `approvedRemoteOrigins`, with no query parameters or fragments.
- Implement minimal semver parsing and range satisfaction in `tools/releases/semver.mjs` and use it to require the host contract version to satisfy `hostContractRange` and every installed singleton version to satisfy its required range.
- Reject unknown required singletons, invalid ranges, duplicate widget types or containers, unapproved origins, mismatched ownership and missing or failed integration-suite evidence during descriptor validation and before catalogue publication.
- Keep state schema versions in release descriptors and require rollback procedures to keep widget state migrations readable across the rollback window or document an explicit recovery path.
- Treat `loaded-first` sharing as local preview behavior only; production compatibility matrices and coordinated host migrations remain launch-time work.

## Consequences

### Positive

- Incompatible releases fail before activation with actionable messages instead of failing in the browser after promotion.
- Host and remote contract expectations are explicit reviewed data rather than implicit build assumptions.
- Catalogue validation can check compatibility without loading remote code.
- Widget state schema versions travel with release evidence and rollback records.

### Negative

- Every widget metadata change that affects the contract requires updating release descriptors and publishing a new immutable version.
- The runtime profile must track the installed shared-runtime versions and the shared-state host contract constant.
- The compatibility check is a local proof; deployment-time mounting against live host builds is still required before production.

### Neutral

- The semver helper intentionally supports the comparator forms used by workspace ranges (`^`, `~`, comparisons and `||`) rather than reimplementing every npm semver feature.
- Tooling now validates widget metadata display and contract fields that were previously only checked at runtime.

## Rejected alternatives

- **Rely on successful builds as compatibility proof** - rejected because independent remote and host builds can succeed while sharing incompatible contracts or singleton versions.
- **Use `loaded-first` sharing as the compatibility check** - rejected because it is a preview convenience and can mask version skew.
- **Pin every widget to one exact host version** - rejected because a range allows compatible host patch and minor releases without a coordinated release.
- **Keep compatibility metadata outside `WidgetMetadata`** - rejected because the metadata source is already the data-only inventory and duplicating fields would drift.
- **Let the backend display an incompatible release without activation checks** - rejected because the catalogue must never present a build that cannot mount against the current host.
- **Add a full semver dependency for local proof** - rejected because the supported workspace range subset is small and testable without another dependency.

## References

- [Platform architecture](../platform-architecture.md)
- [Widget release model](../../configuration/docs/widget-release-model.md)
- [Release validation tooling](../../tools/releases/docs/releases.md)
- [Widget metadata](../../libs/shared-state/docs/widget-metadata.md)
- [Module Federation host](../../apps/showcase/docs/module-federation.md)
- [ADR 0026](./0026-deployed-widget-catalogue-and-per-project-release-pointers.md)
