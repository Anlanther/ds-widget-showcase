import { Directive, TemplateRef, inject, input } from "@angular/core";

/** Marks an ng-template as the content for one wizard step id. */
@Directive({
    selector: "ng-template[wkStepContent]",
})
export class WkStepContent {
    /** Step id that this template renders. */
    readonly id = input.required<string>({ alias: "wkStepContent" });
    /** Template rendered for the matching active step. */
    readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
