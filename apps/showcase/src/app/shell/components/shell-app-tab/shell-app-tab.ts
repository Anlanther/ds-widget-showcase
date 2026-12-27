import { Component, input } from "@angular/core";
import { WorkspacePage } from "../../../features/workbench/workspace-page";
import type { ShellTab } from "../../models/shell-tab.model";

@Component({
    selector: "app-shell-app-tab",
    imports: [WorkspacePage],
    templateUrl: "./shell-app-tab.html",
    styleUrl: "./shell-app-tab.scss",
    host: {
        "data-test": "shell-workspace-panel",
        "[hidden]": "!active()",
        "[attr.inert]": "!active() ? '' : null",
    },
})
export class ShellAppTab {
    readonly tab = input.required<ShellTab>();
    readonly active = input(false);
}
