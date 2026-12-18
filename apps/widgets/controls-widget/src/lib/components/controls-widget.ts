import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
} from "@angular/core";
import { ShowcaseStateService } from "../../../../../../libs/shared-state/src";
import type { WidgetActionHandler } from "../../../../../../libs/shared-state/src";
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
import type { ControlsWidgetState } from "../models/notification-preferences.model";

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
    private readonly showcaseState = inject(ShowcaseStateService);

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
        this.showcaseState.selectWidgetState<ControlsWidgetState>(
            this.widgetId,
            this.workspaceId,
        );

    protected readonly priority = linkedSignal<
        ControlsWidgetState | undefined,
        string
    >({
        source: this.hostState,
        computation: (state) => state?.priority ?? CONTROLS_DEFAULTS.priority,
    });
    protected readonly channel = linkedSignal<
        ControlsWidgetState | undefined,
        string
    >({
        source: this.hostState,
        computation: (state) => state?.channel ?? CONTROLS_DEFAULTS.channel,
    });
    protected readonly threshold = linkedSignal<
        ControlsWidgetState | undefined,
        number
    >({
        source: this.hostState,
        computation: (state) => state?.threshold ?? CONTROLS_DEFAULTS.threshold,
    });
    protected readonly digest = linkedSignal<
        ControlsWidgetState | undefined,
        boolean
    >({
        source: this.hostState,
        computation: (state) => state?.digest ?? CONTROLS_DEFAULTS.digest,
    });
    protected readonly topics = linkedSignal<
        ControlsWidgetState | undefined,
        readonly string[]
    >({
        source: this.hostState,
        computation: (state) => [
            ...(state?.topics ?? CONTROLS_DEFAULTS.topics),
        ],
    });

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
        const initial = this.hostState() ?? CONTROLS_DEFAULTS;
        this.priority.set(initial.priority);
        this.channel.set(initial.channel);
        this.threshold.set(initial.threshold);
        this.digest.set(initial.digest);
        this.topics.set([...initial.topics]);
    }
}
