export function failure(status, error, errors) {
    const result = { ok: false, status, error };
    if (errors !== undefined) {
        result.errors = errors;
    }
    return result;
}
