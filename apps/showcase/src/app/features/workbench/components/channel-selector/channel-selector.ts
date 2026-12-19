import { Component, computed, input, output } from "@angular/core";
import { DsIconButton } from "@design-system/ui";
import { DsSelect } from "@design-system/forms";
import type { DsSelectValue } from "@design-system/forms";
import { DsMenu } from "@design-system/overlays";
import type { DsMenuItem } from "@design-system/overlays";
import { appChannelSelectionLabel } from "@shared-state/shared-state";
import type { AppChannelSelection } from "@shared-state/shared-state";
import {
    APP_CHANNEL_MENU_ITEMS,
    APP_CHANNEL_SELECT_OPTIONS,
    channelSelectionFromValue,
    channelSelectionValue,
} from "../../constants/app-channel.constants";

@Component({
    selector: "app-channel-selector",
    imports: [DsIconButton, DsMenu, DsSelect],
    templateUrl: "./channel-selector.html",
    styleUrl: "./channel-selector.scss",
})
export class ChannelSelector {
    readonly selection = input.required<AppChannelSelection>();
    readonly collapsed = input(false);
    readonly canSwitch = input(false);

    readonly channelSelect = output<AppChannelSelection>();

    protected readonly selectOptions = APP_CHANNEL_SELECT_OPTIONS;
    protected readonly menuItems = APP_CHANNEL_MENU_ITEMS;
    protected readonly selectValue = computed(() =>
        channelSelectionValue(this.selection()),
    );
    protected readonly menuSelectedId = computed(() =>
        channelSelectionValue(this.selection()),
    );
    protected readonly triggerIcon = computed(() =>
        this.selection().kind === "private" ? "lock" : "zap",
    );
    protected readonly triggerLabel = computed(
        () => `App channel: ${appChannelSelectionLabel(this.selection())}`,
    );

    protected onSelectChange(value: DsSelectValue): void {
        if (!this.canSwitch() || typeof value !== "string") {
            return;
        }
        const selection = channelSelectionFromValue(value);
        if (selection) {
            this.channelSelect.emit(selection);
        }
    }

    protected onMenuItemSelect(item: DsMenuItem): void {
        if (!this.canSwitch()) {
            return;
        }
        const selection = channelSelectionFromValue(item.id);
        if (selection) {
            this.channelSelect.emit(selection);
        }
    }
}
