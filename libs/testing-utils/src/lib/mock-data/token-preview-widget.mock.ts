import { DEFAULT_TOKEN_PREVIEW_WIDGET_STATE } from "../../../../shared-state/src";
import type { TokenPreviewWidgetState } from "../../../../shared-state/src";

export const TOKEN_PREVIEW_WIDGET_MOCK_STATES: Readonly<
    Record<string, TokenPreviewWidgetState>
> = {
    default: DEFAULT_TOKEN_PREVIEW_WIDGET_STATE,
};
