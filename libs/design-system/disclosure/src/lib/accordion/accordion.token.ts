import { InjectionToken } from "@angular/core";

export interface DsAccordionCoordinator {
    isMulti(): boolean;
    onPanelExpanded(panel: unknown): void;
}

export const DS_ACCORDION = new InjectionToken<DsAccordionCoordinator>(
    "DS_ACCORDION",
);
