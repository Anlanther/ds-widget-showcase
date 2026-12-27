import { Component, inject } from "@angular/core";
import { WidgetDialogStore } from "../../state/widget-dialog/widget-dialog.store";
import { WidgetDialogCard } from "./widget-dialog-card";

@Component({
    selector: "app-widget-dialog-host",
    imports: [WidgetDialogCard],
    templateUrl: "./widget-dialog-host.html",
    styleUrl: "./widget-dialog-host.scss",
})
export class WidgetDialogHost {
    protected readonly dialogs = inject(WidgetDialogStore);
}
