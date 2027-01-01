import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    Directive,
    TemplateRef,
    contentChildren,
    inject,
    input,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";

/** Template directive defining one label and value item in a definition list. */
@Directive({
    selector: "[dsDefinitionItem]",
})
export class DsDefinitionItem {
    /** Item label rendered in dt. */
    readonly label = input.required<string>();
    readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Semantic definition list for label and value facts. */
@Component({
    selector: "ds-definition-list",
    imports: [NgTemplateOutlet],
    templateUrl: "./definition-list.html",
    styleUrl: "./definition-list.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsDefinitionList {
    protected readonly items = contentChildren(DsDefinitionItem);

    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
}
