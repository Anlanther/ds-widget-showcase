import type { WidgetMetadata } from "@shared-state/shared-state";
import type { AccessDecision } from "../../../core/state/access.model";

export interface WidgetMenuWidget {
    readonly metadata: WidgetMetadata;
    readonly access: AccessDecision;
    readonly domainId?: string;
    readonly widgetGroupId?: string;
    readonly widgetGroupName?: string;
}
