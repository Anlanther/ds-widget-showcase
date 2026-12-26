# User Directory Service

`user-directory-service` (`@user-directory-service/user-directory-service`) provides shared Angular services for user and team directory lookups in widgets and shared widget components.
The service imports and optionally injects `HttpClient` from `@angular/common/http`, so widgets and shared widget components can consume the mock data without registering an HTTP provider.
Its methods return cold RxJS `Observable`s that emit local fixture data after a random 1 to 3 second delay until backend endpoints are wired.
The library is owned by the `employee-directory` project under `people-rewards` and carries `project:employee-directory` and `domain:people-rewards` ownership tags.

## Typical use cases

- An employee and team directory for `people-rewards` workflows, filtering active users by department, role, team or status.
- Desk and team staffing views that resolve team members from a selected team identifier.
- Reviewer and approver discovery in workflow automation, finding a team lead or eligible department member by role or status before assigning a step.

## Public API

Models exported from `@user-directory-service/user-directory-service`:

- `DirectoryUser` - identity, employee ID, name, email, job title, department, team, role, status, location, timezone, contact details, and last activity timestamp.
- `DirectoryTeam` - identity, name, department, description, lead user, and member identifiers.
- `DirectoryUserRole` - `"admin"`, `"trader"`, `"analyst"`, `"operations"`, `"compliance"`, or `"viewer"`.
- `DirectoryUserStatus` - `"active"`, `"away"`, or `"inactive"`.
- `UserQuery` - optional search, role, department, team, and status filters.

`UserDirectoryService` (`@Service()` singleton):

- `users` - readonly signal of the current in-memory user list.
- `teams` - readonly signal of the current in-memory team list.
- `activeUsers` - computed signal of users with an `"active"` status.
- `listUsers(query?)` - returns an Observable that emits users matching the query after the mock delay.
- `getUser(userId)` - returns an Observable that emits a matching user or `undefined`.
- `findUserByEmail(email)` - returns an Observable that emits a user by case-insensitive email or `undefined`.
- `searchUsers(term)` - returns an Observable that emits users matching the display name, email, employee ID, job title, department, or location text.
- `listTeams()` - returns an Observable that emits all teams.
- `getTeam(teamId)` - returns an Observable that emits a matching team or `undefined`.
- `listTeamMembers(teamId)` - returns an Observable that emits users listed in the team member identifiers, emitting an empty list when the team does not exist.
- `updateUserStatus(userId, status)` - updates the in-memory user and emits the updated user, erroring when the user does not exist.
- `resetDirectory()` - restores the user and team fixtures.

## HttpClient usage

The service reserves `protected readonly http` via `inject(HttpClient, { optional: true })`.
The optional injection lets widgets import the service without adding `provideHttpClient()`, while giving future HTTP implementations access to the client.
Each method returns `Observable<T>`, matching `HttpClient` request signatures, so a real endpoint can replace `mockResponse(...)` with `this.http.get(...)` or `this.http.patch(...)` without changing consumers.

## Widget usage

For async loading, error, and retry state, wrap the Observable methods with `rxResource`:

```ts
import { Service, inject } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import { UserDirectoryService } from "@user-directory-service/user-directory-service";

@Service()
export class TeamRosterState {
    private readonly directory = inject(UserDirectoryService);

    readonly roster = rxResource({
        stream: () => this.directory.listUsers({ status: "active" }),
    });

    reload(): void {
        this.roster.reload();
    }
}
```

For a simple one-shot signal without resource loading state, use `toSignal` in an injection context with an initial value:

```ts
import { toSignal } from "@angular/core/rxjs-interop";

readonly users = toSignal(this.directory.listUsers(), {
    initialValue: [],
});
```

The service is listed as a workspace singleton in `createSharedConfig()` in `tools/module-federation/shared.ts`, so the showcase host, widget remotes, and shared widget components share one service instance and one in-memory mock directory state.
Shared widget components in `@widget-kit/*` inject `UserDirectoryService` the same way and keep transport out of component classes.

## Validation

```sh
npx nx run-many -t lint -p user-directory-service --skip-nx-cache
npx nx run-many -t build -p user-directory-service --skip-nx-cache
```
