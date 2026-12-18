import { InjectionToken } from "@angular/core";

export interface DsStepperController {
    isStepActive(step: unknown): boolean;
    isStepCompleted(step: unknown): boolean;
    canActivateStep(step: unknown): boolean;
}

export const DS_STEPPER = new InjectionToken<DsStepperController>(
    "DS_STEPPER",
);
