import { Component, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsCard } from "../card/card";

/** Outlined metric item showing a label and value or projected content. */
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
    /** Metric label shown below the value. */
    readonly label = input.required<string>();
    /** Metric value; when omitted, projected content renders in its place. */
    readonly value = input<string | number | undefined>(undefined);
    /** Optional accent palette key forwarded to the card top accent line. */
    readonly accentTone = input<string | undefined>(undefined);
    /** Optional value written to the host data-test attribute. */
    readonly testId = input<string | undefined>(undefined);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
}
