import { Component, computed, input, signal } from "@angular/core";
import { DsExpansionPanel } from "@design-system/disclosure";
import { DsTable } from "@design-system/data";
import type { DsTableColumn, DsTableRow } from "@design-system/data";
import type { Instrument } from "@instrument-service/instrument-service";

const COLUMNS: readonly DsTableColumn[] = [
    { id: "field", header: "Field" },
    { id: "value", header: "Value" },
];

@Component({
    selector: "app-instrument-reference-panel",
    imports: [DsExpansionPanel, DsTable],
    templateUrl: "./instrument-reference-panel.html",
    styleUrl: "./instrument-reference-panel.scss",
})
export class InstrumentReferencePanel {
    readonly instrument = input<Instrument | null>(null);
    protected readonly expanded = signal(false);
    protected readonly columns = COLUMNS;
    protected readonly rows = computed<readonly DsTableRow[]>(() => {
        const instrument = this.instrument();
        if (!instrument) {
            return [];
        }
        const entries: readonly (readonly [string, string])[] = [
            ["Symbol", instrument.symbol],
            ["Name", instrument.name],
            ["Type", instrument.type],
            ["Asset class", instrument.assetClass],
            ["ISIN", instrument.isin ?? "Not available"],
            ["Sector", instrument.sector ?? "Not available"],
            ["Exchange", instrument.exchange],
            ["Currency", instrument.currency],
            ["Lot size", String(instrument.lotSize)],
            ["Tick size", String(instrument.tickSize)],
            ["Status", instrument.status],
        ];
        return entries.map(([field, value]) => ({ field, value }));
    });
}
