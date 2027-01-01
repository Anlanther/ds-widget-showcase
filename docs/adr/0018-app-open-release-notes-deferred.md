# ADR 0018: App-Open Release Notes Deferred

## Status

Accepted; app-open release notes are deferred and not implemented.

## Date

2027-01-01

## Scope

- `showcase`
- `shell`
- `widget`
- `apps`
- `releases`
- `configuration`
- `local-backend`

## Context

A feature was proposed to show release notes when a user opens an app, containing all changes made since the last release.
The platform does not release apps as units.
The host and shared runtime release independently, widget remotes release per owning project through immutable release descriptors and environment pointers, and apps are admin-managed catalog composition of workspaces and widget types; see [ADR 0009](./0009-deployments-releases-and-compatibility.md) and [widget-release-model.md](../../configuration/docs/widget-release-model.md).
An app's release state would therefore have to be derived from the running host build, the active release of every widget in the app's workspaces and the app definition, and "last release" would have to mean the state the user last acknowledged rather than a previous app release.
Release descriptors record build commits, compatibility ranges and test evidence but no human-written notes, and the platform treats the backend as a shared-definition authority rather than an editorial content system, so notes would have to be authored by owning projects in immutable descriptors.
The release details popover already exposes the running version, commit, runtime configuration and loaded widgets with project, version, release ID and disabled state, and the Lifecycle console and release audit cover release operations for admins, so the missing capability is human-readable change communication rather than release visibility.

Analysis of the feature surfaced constraints that make it expensive and low value in this platform:

- **Shared widgets across projects and apps.** A widget type has one owning project and one release stream, while apps owned by different projects can place the same widget such as `core-filter`; notes would need per-widget granularity so apps show only notes for widgets they use, aggregation across owning projects, and either per-app prompts that repeat the same shared widget update or per-user release item acknowledgements to deduplicate it.
- **App-specific widget states, looks and features.** A widget can present multiple states, looks and features that are unavailable or hidden depending on the app; a note authored at widget-version level cannot accurately describe what changed in a specific app, and per-app notes would duplicate authoring across consuming teams and go stale.
- **Frequent team deployments.** Teams deploy often and many releases contain no user-visible change, so an app-open prompt would become routine noise that users dismiss and notes would require continuous curation at the same cadence.
- **Release history and state costs.** Showing all changes when a user skips versions requires server-side diffs over release history and promotions, rollback items, stable release item identity, access-filtered aggregation so hidden widgets and workspaces do not leak, a new per-user acknowledgement record, and shell UI for the prompt and history.
- **Authoring gap.** No notes content exists today, so an initial implementation could only report version bumps that users can already infer from the release details popover.

## Decision

- Do not implement app-open release notes, derived app release fingerprints, release item acknowledgements, per-user seen state, or a release notes dialog in Showcase now.
- Make no changes to release descriptors, `releases:check`, local backend records or endpoints, or ADR 0007 per-user state for this feature.
- Keep the release details popover and the Lifecycle console as the authoritative in-app views of running versions, release IDs, disabled widgets and release operations.
- Prefer change communication outside the app: publish changelog or release announcements from merged pull requests or release history where users already receive them, and link from the release details popover when useful.
- If in-app notes are revisited, start with optional per-widget notes on release entries shown on demand instead of an app-open prompt, avoid claiming app-specific availability for widget states, looks or hidden features, and require evidence that notes are authored and used before adding acknowledgement or prompting.
- Revisit only when release note authoring is mandated or routinely practiced, when external users require proactive change notification, or when usage evidence shows demand.

## Alternatives considered

- **Derived app release state with an app-open dialog** - would derive app release state from the host build, active widget versions and app definition, diff it against the user's last acknowledged state, and prompt when opening the app; deferred because of shared widget deduplication, access filtering, rollback handling, API and per-user state costs, and because frequent deployments would turn the prompt into noise.
- **Per-app last-seen fingerprint** - the simplest diff model, but it prompts users again for the same shared widget change in every app that uses the widget; replaced in the analysis by per-user release item acknowledgements, which add more state, and neither is implemented.
- **Explicit app release records and a versioned app release stream** - would provide named app releases with curated cross-team notes, but duplicates per-project pointers, conflicts with independent promotion and rollback, and creates a second release model to keep aligned; rejected.
- **Lightweight last-seen timestamp with release audit summary** - would show factual promotions, rollbacks and disables since a per-user timestamp; deferred because frequent deployments produce noisy technical lists, it does not explain user-facing changes, and it still introduces per-user state.
- **Auto-generated notes from commits or merged pull requests** - rejected as the in-app source of truth because internal changes and app-specific visibility make notes noisy or misleading; acceptable only as drafts for human-curated changelog entries.
- **Passive per-widget notes in release details or widget information** - the lowest-cost in-app option if notes are written; deferred until projects author notes, with any future presentation avoiding claims about app-specific availability.
- **Notification center or host dialog as the delivery surface** - session-only notification history cannot hold durable release state, and widget dialogs target widget content rather than host-owned informational notes, so neither removes the data and authoring work.

## Consequences

- No descriptor fields, validation rules, backend endpoints, per-user records, shell services, dialogs or tests are added for release notes.
- Users receive no in-app summary of changes since their last visit; they can still inspect running versions, commits and loaded widget release IDs in the release details popover, and admins retain the Lifecycle console and release audit.
- Change communication depends on external releases, changelog or announcement channels, so the platform does not interrupt users on app open and stores no per-user seen state.
- Shared widgets, app-specific widget states and looks, hidden features and frequent team deployments remain out of scope for automatic release notes; a future proposal must address them explicitly in a new ADR.
- The analysis above is recorded so future proposals do not rediscover the ownership, deduplication, access filtering and authoring costs.

## References

- [ADR 0007](./0007-state-persistence-auth-and-app-catalog.md)
- [ADR 0009](./0009-deployments-releases-and-compatibility.md)
- [platform-architecture.md](../platform-architecture.md)
- [widget-release-model.md](../../configuration/docs/widget-release-model.md)
- [top-bar-controls.md](../../apps/showcase/docs/top-bar-controls.md)
- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- [widget-lifecycle.md](../../apps/showcase/docs/widget-lifecycle.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- [releases.md](../../tools/releases/docs/releases.md)
- `configuration/releases/showcase-examples/showcase-examples-1.2.0.json`
- `configuration/apps/core-dashboard/app.json`
- `apps/showcase/src/app/shell/components/shell-release-details/release-details-panel.ts`
