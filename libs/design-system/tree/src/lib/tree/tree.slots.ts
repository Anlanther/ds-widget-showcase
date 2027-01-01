import { Directive, TemplateRef, inject } from "@angular/core";
import { DsTreeSlotContext } from "./tree.types";

/** Marks a template as the left-aligned tree node start slot. */
@Directive({
    selector: "[dsTreeStart]",
})
export class DsTreeStart {
    readonly template = inject<TemplateRef<DsTreeSlotContext>>(TemplateRef);
}

/** Marks a template as the right-aligned tree node end slot. */
@Directive({
    selector: "[dsTreeEnd]",
})
export class DsTreeEnd {
    readonly template = inject<TemplateRef<DsTreeSlotContext>>(TemplateRef);
}
