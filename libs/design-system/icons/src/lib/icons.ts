import type { DsIconRegistry } from "./icon-types";
import { assertUniqueIconNames, deepFreeze } from "./icon-types";
import { ACTION_ICONS } from "./categories/actions";
import { COLLABORATION_ICONS } from "./categories/collaboration";
import { DATA_ICONS } from "./categories/data";
import { GENERAL_ICONS } from "./categories/general";
import { NAVIGATION_ICONS } from "./categories/navigation";
import { STATUS_ICONS } from "./categories/status";

export type { DsIconDefinition, DsIconRegistry } from "./icon-types";

/**
 * Built-in icon set grouped by functional category.
 * Categories describe intended UI and workflow usage; custom icons registered
 * through `provideDesignSystem({ icons })` or `registerIcons` remain plain
 * `DsIconRegistry` entries.
 */
export const DS_ICON_CATEGORIES = deepFreeze({
    navigation: NAVIGATION_ICONS,
    actions: ACTION_ICONS,
    status: STATUS_ICONS,
    data: DATA_ICONS,
    collaboration: COLLABORATION_ICONS,
    general: GENERAL_ICONS,
} as const satisfies Readonly<Record<string, DsIconRegistry>>);

export type DsIconCategory = keyof typeof DS_ICON_CATEGORIES;

assertUniqueIconNames(DS_ICON_CATEGORIES);

/**
 * Built-in icon set. Every icon is a 24x24 stroked SVG definition.
 * Applications and designs systems can replace or extend this registry
 * through `provideDesignSystem({ icons: { ... } })` or via the
 * `DsDesignSystemService.registerIcons` method.
 */
const ICONS = {
    ...NAVIGATION_ICONS,
    ...ACTION_ICONS,
    ...STATUS_ICONS,
    ...DATA_ICONS,
    ...COLLABORATION_ICONS,
    ...GENERAL_ICONS,
} as const satisfies DsIconRegistry;

export type DsBuiltInIconName = keyof typeof ICONS;

export const DS_DEFAULT_ICONS: DsIconRegistry = deepFreeze(ICONS);

export const DS_FALLBACK_ICON_NAME = "circle";
