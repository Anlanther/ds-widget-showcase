export function gridDemoErrorMessage(
    error: unknown,
    fallback: string,
): string | null {
    return error
        ? error instanceof Error
            ? error.message
            : fallback
        : null;
}
