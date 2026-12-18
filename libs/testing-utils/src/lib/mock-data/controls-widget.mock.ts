import { DEFAULT_CONTROLS_WIDGET_STATE } from "../../../../shared-state/src";
import type { ControlsWidgetState } from "../../../../shared-state/src";

export const CONTROLS_WIDGET_MOCK_STATES: Readonly<
    Record<string, ControlsWidgetState>
> = {
    analytics: DEFAULT_CONTROLS_WIDGET_STATE,
};
