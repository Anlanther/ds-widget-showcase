import { Directive, TemplateRef, inject } from "@angular/core";
import { DsTreeSlotContext } from "./tree.types";

@Directive({
    selector: "[dsTreeStart]",
})
export class DsTreeStart {
    readonly template = inject<TemplateRef<DsTreeSlotContext>>(TemplateRef);
}

@Directive({
    selector: "[dsTreeEnd]",
})
export class DsTreeEnd {
    readonly template = inject<TemplateRef<DsTreeSlotContext>>(TemplateRef);
}
