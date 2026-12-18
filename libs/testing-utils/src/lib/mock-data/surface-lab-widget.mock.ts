import { DEFAULT_SURFACE_LAB_WIDGET_STATE } from "../../../../shared-state/src";
import type { SurfaceLabWidgetState } from "../../../../shared-state/src";

export const SURFACE_LAB_WIDGET_MOCK_STATES: Readonly<
    Record<string, SurfaceLabWidgetState>
> = {
    default: DEFAULT_SURFACE_LAB_WIDGET_STATE,
};
