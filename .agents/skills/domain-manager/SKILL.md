---
name: domain-manager
description: Owns business domains and projects in configuration/projects, their project:<id> and domain:<id> ownership tags, app fixtures, generated CODEOWNERS, launch gates, pilot measurements and onboarding docs. Covers choosing the owning domain and project, registering widget-bearing and app-owning projects, ownership transfers with stable identity, and validating with projects:check. Use when adding, changing, transferring or validating a domain or project, deciding where a new project belongs, assigning an app to a project, updating configuration/docs/domain-ownership.md or configuration/docs/domain-onboarding.md, or fixing ownership, tag or CODEOWNERS validation errors.
---

# Domain Manager

This skill owns business domains and projects in `configuration/projects/`, controlled domain widget groups in `configuration/domains/`, their ownership tags, the generated `.github/CODEOWNERS` entries and the onboarding docs.
A domain is a business responsibility label for ownership and taxonomy; it never grants access, permissions or widget placement rights.
App composition, workspace topology, widget ordering and app seed content belong to `app-creator`; this skill owns ownership records, project and domain registration, validation mechanics, CODEOWNERS and launch gates.

Read `AGENTS.md` and `.github/instructions/nx-instructions.md` first.
Read `configuration/docs/index.md` for the configuration documentation set, then `configuration/docs/domain-ownership.md` and `configuration/docs/domain-onboarding.md` before choosing a domain or project and before changing any record; they own the taxonomy, registry schema, placement rules, onboarding steps and pending onboarding.
Read `configuration/docs/launch-gates.md` when changing `configuration/launch-gates.json` or `configuration/measurements/pilot.json`.
Read `docs/adr/0008-project-ownership-widget-lifecycle-and-launch-gates.md` and `docs/adr/0005-widget-layout-generator-local-development-and-tests.md` before changing registry fields, review policy or ownership moves.
Widget remotes belong to `widget-manager`, shared widget components to `widget-kit-manager`, domain mock services to `mock-services-manager`, interop contracts to `interop-manager`, docs and indexes to `doc-manager`, package READMEs to `readme-manager`, decision records to `adr-creator`, and workflow dispatch, deployment or widget release actions to `release-manager`.
Every path is relative to the project root.

## Index

| File                               | Read when                                                                        |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `references/project-onboarding.md` | Onboarding or changing a project, domain, ownership tag, fixture or gate record. |
| `references/ownership-transfer.md` | Transferring a project, widget or service library to new owners or a domain.     |

## 1. Choose the domain and project

1. Take the domain from the taxonomy in `configuration/docs/domain-ownership.md`; prefer existing domains and projects over new ones.
   Register or choose a controlled widget capability group in `configuration/domains/<domain-id>.json` before onboarding a widget remote.
2. Place a project with the team accountable for its business capability, data and support.
3. Do not create a domain because a delivery team changed or a widget gained consumers in several domains; transfer ownership instead.
4. Add a new domain only when the request needs one: append its ID to `DOMAIN_IDS` in `tools/projects/domains.mjs` and add the taxonomy row in `configuration/docs/domain-ownership.md`. Add `configuration/domains/<domain-id>.json` only when the domain gains widget groups. Keep optional enterprise-support domains out of scope until internal operations are confirmed in scope.

## 2. Onboard or change a project

Open `references/project-onboarding.md` and follow it in order: project record, ownership tags, app fixtures, CODEOWNERS, launch gates and pilot measurements, docs, validation.

## 3. Keep app-owning projects honest

1. Register the record, reviewed `configuration/apps/<slug>/app.json` using a canonical category from `configuration/app-categories.json`, ownership tags on owned service libraries, CODEOWNERS and docs; unknown categories fail validation and legacy stored categories normalize to the default category instead of dropping apps.
   Coordinate app composition and workspace widget placement with `app-creator` before changing app seed ownership.
2. Do not generate widget remotes, release descriptors or widget releases for a project that owns only an app.
3. App owner registration gives no widget release rights; widget release rights stay with each widget project.

## 4. Transfer ownership

Open `references/ownership-transfer.md` and follow it; identities stay stable while owners change.

## 5. Validate

Run from the project root:

```sh
npx nx run projects:sync-codeowners
npx nx run projects:check
npx nx run projects:test
npx nx run ports:check
npm run test:tools
npm run docs:check
```

Run `npx nx run local-backend:test` after changing app fixtures, release fixtures or fixture teams in `tools/local-backend/auth/oauth/mock-identity.mjs`.
Run `npm run test:release` when gate evidence or production approval in `configuration/launch-gates.json` changes.

Check before reporting:

1. `projects:check` passes and `projects:sync-codeowners` leaves no further diff.
2. Every owned widget remote and domain-owned service library carries matching `project:<id>` and `domain:<id>` tags.
3. Every changed `configuration/apps/<slug>/` folder has an app seed and an `ownerProjectId` that names a registered project.
4. The registered projects table in `configuration/docs/domain-ownership.md` and the pending onboarding list in `configuration/docs/domain-onboarding.md` match the records changed.
5. No production onboarding approval, release descriptor or widget release is claimed without explicit approval.

## 6. Report

- Domain and project chosen, and why placement fits the capability and placement rules.
- Records, fixtures, tags, CODEOWNERS, launch-gate or measurement changes with paths.
- Docs updated and indexes refreshed.
- Validation run, and anything left unverified or needing explicit production approval.
