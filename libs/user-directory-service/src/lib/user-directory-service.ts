import { HttpClient } from "@angular/common/http";
import { Service, computed, inject, signal } from "@angular/core";
import { DateService } from "@date-service/date-service";
import type { Observable } from "rxjs";
import type {
    DirectoryTeam,
    DirectoryUser,
    DirectoryUserStatus,
    UserQuery,
} from "./user-directory-service.types";
import { mockResponse } from "./internal/mock-response";
import { createMockTeams, createMockUsers } from "./internal/mock-directory";

function cloneTeam(team: DirectoryTeam): DirectoryTeam {
    return { ...team, memberIds: [...team.memberIds] };
}

function filterUsers(
    users: readonly DirectoryUser[],
    query: UserQuery,
): readonly DirectoryUser[] {
    const term = query.search?.trim().toLowerCase() ?? "";

    return users
        .filter((user) => {
            if (query.role && user.role !== query.role) {
                return false;
            }
            if (query.department && user.department !== query.department) {
                return false;
            }
            if (query.teamId && user.teamId !== query.teamId) {
                return false;
            }
            if (query.status && user.status !== query.status) {
                return false;
            }
            if (!term) {
                return true;
            }
            return [
                user.displayName,
                user.email,
                user.employeeId,
                user.jobTitle,
                user.department,
                user.location,
            ].some((value) => value.toLowerCase().includes(term));
        })
        .map((user) => ({ ...user }));
}

/**
 * Mock user and team directory service for widgets.
 * Methods return cold Observables that emit local fixture data until HTTP endpoints are wired.
 */
@Service()
export class UserDirectoryService {
    /**
     * Reserved for the future HTTP transport.
     * Injected optionally so widgets can consume the mock service without providing HttpClient.
     */
    protected readonly http = inject(HttpClient, { optional: true });

    private readonly usersState =
        signal<readonly DirectoryUser[]>(createMockUsers());
    private readonly teamsState =
        signal<readonly DirectoryTeam[]>(createMockTeams());

    readonly users = this.usersState.asReadonly();
    readonly teams = this.teamsState.asReadonly();
    readonly activeUsers = computed(() =>
        this.usersState().filter((user) => user.status === "active"),
    );

    listUsers(query: UserQuery = {}): Observable<readonly DirectoryUser[]> {
        return mockResponse(() => filterUsers(this.usersState(), query));
    }

    getUser(userId: string): Observable<DirectoryUser | undefined> {
        return mockResponse(() => {
            const user = this.usersState().find(
                (candidate) => candidate.id === userId,
            );
            return user ? { ...user } : undefined;
        });
    }

    findUserByEmail(email: string): Observable<DirectoryUser | undefined> {
        return mockResponse(() => {
            const normalizedEmail = email.trim().toLowerCase();
            const user = this.usersState().find(
                (candidate) =>
                    candidate.email.toLowerCase() === normalizedEmail,
            );
            return user ? { ...user } : undefined;
        });
    }

    searchUsers(term: string): Observable<readonly DirectoryUser[]> {
        return this.listUsers({ search: term });
    }

    listTeams(): Observable<readonly DirectoryTeam[]> {
        return mockResponse(() => this.teamsState().map(cloneTeam));
    }

    getTeam(teamId: string): Observable<DirectoryTeam | undefined> {
        return mockResponse(() => {
            const team = this.teamsState().find(
                (candidate) => candidate.id === teamId,
            );
            return team ? cloneTeam(team) : undefined;
        });
    }

    listTeamMembers(teamId: string): Observable<readonly DirectoryUser[]> {
        return mockResponse(() => {
            const team = this.teamsState().find(
                (candidate) => candidate.id === teamId,
            );
            if (!team) {
                return [];
            }
            const memberIds = new Set(team.memberIds);
            return this.usersState()
                .filter((user) => memberIds.has(user.id))
                .map((user) => ({ ...user }));
        });
    }

    updateUserStatus(
        userId: string,
        status: DirectoryUserStatus,
    ): Observable<DirectoryUser> {
        return mockResponse(() => {
            const current = this.usersState().find(
                (user) => user.id === userId,
            );
            if (!current) {
                throw new Error(`User "${userId}" was not found.`);
            }

            const updated: DirectoryUser = {
                ...current,
                status,
                lastActiveAt: DateService.nowISO(),
            };

            this.usersState.update((users) =>
                users.map((user) => (user.id === userId ? updated : user)),
            );
            return { ...updated };
        });
    }

    resetDirectory(): void {
        this.usersState.set(createMockUsers());
        this.teamsState.set(createMockTeams());
    }
}
