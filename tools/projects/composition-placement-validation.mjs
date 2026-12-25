import {
    isNonEmptyString,
    isNonNegativeInteger,
    isPositiveInteger,
    isRecord,
} from "./validation-primitives.mjs";

const MAX_GRID_COLUMNS = 12;

export function validateCompositionPlacements(
    workspace,
    workspaceIndex,
    workspaceWidgetTypes,
    context,
    placementIds,
) {
    const errors = [];
    const prefix = `workspaces[${workspaceIndex}]`;
    const placements = workspace["placements"];
    const placedTypes = new Set();
    if (!Array.isArray(placements) || placements.length === 0) {
        errors.push(`${prefix}.placements must be a non-empty array.`);
    } else {
        placements.forEach((placement, placementIndex) => {
            const placementPrefix = `${prefix}.placements[${placementIndex}]`;
            if (!isRecord(placement)) {
                errors.push(`${placementPrefix} must be an object.`);
                return;
            }
            const placementId = placement["placementId"];
            if (!isNonEmptyString(placementId)) {
                errors.push(
                    `${placementPrefix}.placementId must be a non-empty string.`,
                );
            } else if (placementIds.has(placementId)) {
                errors.push(
                    `${placementPrefix}.placementId "${placementId}" is not unique.`,
                );
            } else {
                placementIds.add(placementId);
            }
            const widgetType = placement["widgetType"];
            if (!isNonEmptyString(widgetType)) {
                errors.push(
                    `${placementPrefix}.widgetType must be a non-empty string.`,
                );
            } else {
                placedTypes.add(widgetType);
                if (!workspaceWidgetTypes.includes(widgetType)) {
                    errors.push(
                        `${placementPrefix}.widgetType "${widgetType}" is not listed in ${prefix}.widgetTypes.`,
                    );
                }
                if (
                    context.catalogue &&
                    !context.catalogueByType.has(widgetType)
                ) {
                    errors.push(
                        `${placementPrefix}.widgetType "${widgetType}" is not in the candidate widget catalogue.`,
                    );
                }
            }
            const x = placement["x"];
            const y = placement["y"];
            const cols = placement["cols"];
            const rows = placement["rows"];
            if (
                !isNonNegativeInteger(x) ||
                !isNonNegativeInteger(y) ||
                !isPositiveInteger(cols) ||
                !isPositiveInteger(rows)
            ) {
                errors.push(
                    `${placementPrefix} must declare integer x and y of 0 or more and positive integer cols and rows.`,
                );
            } else if (
                cols > MAX_GRID_COLUMNS ||
                x + cols > MAX_GRID_COLUMNS
            ) {
                errors.push(
                    `${placementPrefix} must fit inside ${MAX_GRID_COLUMNS} grid columns.`,
                );
            }
        });
    }
    for (const widgetType of workspaceWidgetTypes) {
        if (!placedTypes.has(widgetType)) {
            errors.push(
                `${prefix}.widgetTypes entry "${widgetType}" has no placement.`,
            );
        }
    }
    return errors;
}
