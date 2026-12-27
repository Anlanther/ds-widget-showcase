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

@Directive({
    selector: "[dsDefinitionItem]",
})
export class DsDefinitionItem {
    readonly label = input.required<string>();
    readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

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

    readonly size = input<DsSize | undefined>(undefined);
}
