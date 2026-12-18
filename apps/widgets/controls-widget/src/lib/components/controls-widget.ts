import { Component, computed, input, signal } from "@angular/core";
import type { WidgetActionHandler } from "@showcase/state";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    DsCardIconTone,
} from "@design-system/ui";
import {
    DsCheckbox,
    DsChipList,
    DsChipListValue,
    DsRadioGroup,
    DsSelect,
    DsSelectValue,
    DsSlider,
    DsSliderValue,
} from "@design-system/forms";
import { DsDivider } from "@design-system/layout";
import {
    CHANNEL_OPTIONS,
    CONTROLS_DEFAULTS,
    PRIORITY_OPTIONS,
    TOPIC_OPTIONS,
} from "../constants/controls.constants";

@Component({
    selector: "app-controls-widget",
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsBadge,
        DsButton,
        DsCheckbox,
        DsChipList,
        DsDivider,
        DsRadioGroup,
        DsSelect,
        DsSlider,
    ],
    templateUrl: "./controls-widget.html",
    styleUrl: "./controls-widget.scss",
})
export class ControlsWidget {
    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    protected readonly priority = signal(CONTROLS_DEFAULTS.priority);
    protected readonly channel = signal(CONTROLS_DEFAULTS.channel);
    protected readonly threshold = signal(CONTROLS_DEFAULTS.threshold);
    protected readonly digest = signal(CONTROLS_DEFAULTS.digest);
    protected readonly topics = signal<readonly string[]>([
        ...CONTROLS_DEFAULTS.topics,
    ]);

    protected readonly priorityOptions = PRIORITY_OPTIONS;
    protected readonly channelOptions = CHANNEL_OPTIONS;
    protected readonly topicOptions = TOPIC_OPTIONS;
    protected readonly formatThreshold = (value: number): string => `${value}%`;
    protected readonly summary = computed(() => {
        const topics = this.topics();
        const topicText =
            topics.length === 0
                ? "no topics"
                : `${topics.length} ${topics.length === 1 ? "topic" : "topics"}`;
        const digestText = this.digest() ? "digest on" : "digest off";
        return `${this.priority()} priority - ${this.channel()} - ${topicText} - ${digestText}`;
    });

    protected onPriorityChange(value: string | null): void {
        if (value) {
            this.priority.set(value);
        }
    }

    protected onChannelChange(value: DsSelectValue): void {
        if (typeof value === "string") {
            this.channel.set(value);
        }
    }

    protected onThresholdChange(value: DsSliderValue): void {
        if (typeof value === "number") {
            this.threshold.set(value);
        }
    }

    protected onTopicsChange(value: DsChipListValue): void {
        if (Array.isArray(value)) {
            this.topics.set(value);
        } else if (typeof value === "string") {
            this.topics.set([value]);
        } else {
            this.topics.set([]);
        }
    }

    protected reset(): void {
        this.priority.set(CONTROLS_DEFAULTS.priority);
        this.channel.set(CONTROLS_DEFAULTS.channel);
        this.threshold.set(CONTROLS_DEFAULTS.threshold);
        this.digest.set(CONTROLS_DEFAULTS.digest);
        this.topics.set([...CONTROLS_DEFAULTS.topics]);
    }
}
