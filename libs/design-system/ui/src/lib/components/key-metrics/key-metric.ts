import { Component, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsCard } from "../card/card";

@Component({
    selector: "ds-key-metric",
    imports: [DsCard],
    templateUrl: "./key-metric.html",
    styleUrl: "./key-metric.scss",
    host: {
        role: "listitem",
        "[attr.data-ds-density]": "size() ?? null",
        "[attr.data-test]": "testId() ?? null",
    },
})
export class DsKeyMetric {
    readonly label = input.required<string>();
    readonly value = input<string | number | undefined>(undefined);
    readonly accentTone = input<string | undefined>(undefined);
    readonly testId = input<string | undefined>(undefined);
    readonly size = input<DsSize | undefined>(undefined);
}
