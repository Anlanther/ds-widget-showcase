import { Component, input, output } from "@angular/core";
import { DsBadge, DsIcon, DsIconButton } from "@design-system/ui";
import type { WorkspaceConfig } from "../../models/workbench.model";

@Component({
    selector: "app-workspace-compact-bar",
    imports: [DsBadge, DsIcon, DsIconButton],
    templateUrl: "./workspace-compact-bar.html",
    styleUrl: "./workspace-compact-bar.scss",
})
export class WorkspaceCompactBar {
    readonly workspace = input.required<WorkspaceConfig>();
    readonly openDrawer = output<void>();
}
