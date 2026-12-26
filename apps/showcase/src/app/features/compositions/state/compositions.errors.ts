import { HttpErrorResponse } from "@angular/common/http";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function toErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
        const body: unknown = error.error;
        if (isRecord(body) && typeof body["error"] === "string") {
            const message = body["error"];
            const details = Array.isArray(body["details"]) ? body["details"] : [];
            const extra = details.filter(
                (item): item is string =>
                    typeof item === "string" && item !== message,
            );
            return extra.length > 0
                ? `${message} (${extra.slice(0, 3).join("; ")})`
                : message;
        }
        return `Request failed with status ${error.status}.`;
    }
    return error instanceof Error
        ? error.message
        : "The composition request failed.";
}

export function errorText(error: unknown, fallback: string): string | null {
    if (!error) {
        return null;
    }
    return error instanceof Error ? error.message : fallback;
}
