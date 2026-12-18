export type DirectoryUserRole =
    | "admin"
    | "trader"
    | "analyst"
    | "operations"
    | "compliance"
    | "viewer";

export type DirectoryUserStatus = "active" | "away" | "inactive";

export interface DirectoryUser {
    readonly id: string;
    readonly employeeId: string;
    readonly firstName: string;
    readonly lastName: string;
    readonly displayName: string;
    readonly email: string;
    readonly jobTitle: string;
    readonly department: string;
    readonly teamId: string | null;
    readonly role: DirectoryUserRole;
    readonly status: DirectoryUserStatus;
    readonly location: string;
    readonly timezone: string;
    readonly phone: string | null;
    readonly avatarUrl: string | null;
    readonly lastActiveAt: string;
}

export interface DirectoryTeam {
    readonly id: string;
    readonly name: string;
    readonly department: string;
    readonly description: string;
    readonly leadUserId: string | null;
    readonly memberIds: readonly string[];
}

export interface UserQuery {
    readonly search?: string;
    readonly role?: DirectoryUserRole;
    readonly department?: string;
    readonly teamId?: string;
    readonly status?: DirectoryUserStatus;
}
