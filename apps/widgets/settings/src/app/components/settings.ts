import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
} from "@angular/core";
import { SharedStateService } from "@shared-state/shared-state";
import type { WidgetActionHandler } from "@shared-state/shared-state";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    DsCardIconTone,
} from "@design-system/ui";
import { DsToggle } from "@design-system/forms";
import { DsDivider } from "@design-system/layout";
import { DEFAULT_SETTINGS_STATE } from "../constants/toggles.constants";
import type { SettingsState } from "../models/toggle-item.model";

@Component({
    selector: "app-settings",
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsBadge,
        DsButton,
        DsDivider,
        DsToggle,
    ],
    templateUrl: "./settings.html",
    styleUrl: "./settings.scss",
})
export class Settings {
    private readonly showcaseState = inject(SharedStateService);

    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    private readonly hostState =
        this.showcaseState.selectWidgetState<SettingsState>(
            this.widgetId,
            this.workspaceId,
        );

    protected readonly overrides = linkedSignal<
        SettingsState | undefined,
        Record<string, boolean>
    >({
        source: this.hostState,
        computation: () => ({}),
        debugName: "settingsWidget.overrides",
    });
    protected readonly baseToggles = computed(
        () => this.hostState()?.toggles ?? DEFAULT_SETTINGS_STATE.toggles,
        { debugName: "settingsWidget.baseToggles" },
    );
    protected readonly toggles = computed(
        () => {
            const overrides = this.overrides();
            return this.baseToggles().map((toggle) => ({
                ...toggle,
                checked: overrides[toggle.id] ?? toggle.defaultChecked,
            }));
        },
        { debugName: "settingsWidget.toggles" },
    );
    protected readonly enabledCount = computed(
        () => this.toggles().filter((toggle) => toggle.checked).length,
        { debugName: "settingsWidget.enabledCount" },
    );

    protected onChanged(id: string, checked: boolean): void {
        this.overrides.update((current) => ({ ...current, [id]: checked }));
    }

    protected reset(): void {
        this.overrides.set({});
    }
}
