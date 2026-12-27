import { Component, computed, input, output } from "@angular/core";
import type { DsTabItem } from "@design-system/navigation";
import { DsTabs } from "@design-system/navigation";
import { AppsDirectory } from "./apps-directory";
import type { AppCardItem } from "./models/app-card.model";
import type { AppsView } from "./models/apps-view.model";
import { isAppsView } from "./models/apps-view.model";
import { MyApps } from "./my-apps";

@Component({
    selector: "app-apps-page",
    imports: [DsTabs, AppsDirectory, MyApps],
    templateUrl: "./apps-page.html",
    styleUrl: "./apps-page.scss",
})
export class AppsPage {
    readonly view = input<AppsView>("directory");
    readonly locked = input(false);

    readonly viewChange = output<AppsView>();
    readonly openApp = output<AppCardItem>();

    protected readonly viewTabs = computed<readonly DsTabItem[]>(
        () => {
            const view = this.view();
            const locked = this.locked();
            return [
                {
                    id: "directory",
                    label: "Directory",
                    icon: "grid",
                    testId: "apps-view-directory",
                    disabled: locked && view !== "directory",
                },
                {
                    id: "my-apps",
                    label: "My apps",
                    icon: "user",
                    testId: "apps-view-my-apps",
                    disabled: locked && view !== "my-apps",
                },
            ];
        },
        { debugName: "appsPage.viewTabs" },
    );

    protected onViewChange(viewId: string | null): void {
        if (isAppsView(viewId)) {
            this.viewChange.emit(viewId);
        }
    }

    protected openDirectory(): void {
        this.viewChange.emit("directory");
    }
}
