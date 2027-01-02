import type {
    GridColumnKind,
    GridColumnSpec,
} from "./grid-column.model";

function kindsOf<TData>(spec: GridColumnSpec<TData>): readonly GridColumnKind[] {
    if (spec.kinds === undefined) {
        if (spec.action) {
            return ["actions"];
        }
        return ["text"];
    }
    return Array.isArray(spec.kinds)
        ? spec.kinds
        : [spec.kinds as GridColumnKind];
}

export function validateGridColumnSpecs<TData>(
    specs: readonly GridColumnSpec<TData>[],
): readonly string[] {
    const errors: string[] = [];
    const seen = new Set<string>();
    for (const spec of specs) {
        if (!spec.id || spec.id.trim().length === 0) {
            errors.push("Every column spec needs a stable id.");
            continue;
        }
        if (seen.has(spec.id)) {
            errors.push(`Duplicate column id "${spec.id}".`);
        }
        seen.add(spec.id);
        if (!spec.header || spec.header.trim().length === 0) {
            errors.push(`Column "${spec.id}" needs a header.`);
        }
        if (
            kindsOf(spec).includes("actions") &&
            !spec.action &&
            (spec.actions ?? []).length === 0
        ) {
            errors.push(`Action column "${spec.id}" needs an action descriptor.`);
        }
        if (
            (spec.editor?.kind === "select" ||
                spec.editor?.kind === "richSelect") &&
            (spec.editor.options ?? spec.options ?? []).length === 0
        ) {
            errors.push(
                `Select editor on column "${spec.id}" needs at least one option.`,
            );
        }
        if (spec.editor?.kind === "number") {
            for (const validator of spec.editor.validators ?? []) {
                if (
                    (validator.kind === "min" || validator.kind === "max") &&
                    typeof validator.value !== "number"
                ) {
                    errors.push(
                        `Column "${spec.id}" has a numeric validator without a numeric limit.`,
                    );
                }
            }
        }
    }
    return errors;
}
