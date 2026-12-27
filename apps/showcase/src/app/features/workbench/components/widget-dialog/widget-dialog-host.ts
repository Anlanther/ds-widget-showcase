import { Component, inject } from "@angular/core";
import { WidgetDialogStore } from "../../state/widget-dialog/widget-dialog.store";
import { WidgetDialogWindow } from "./widget-dialog-window";

@Component({
    selector: "app-widget-dialog-host",
    imports: [WidgetDialogWindow],
    templateUrl: "./widget-dialog-host.html",
    styleUrl: "./widget-dialog-host.scss",
})
export class WidgetDialogHost {
    protected readonly dialogs = inject(WidgetDialogStore);
}
