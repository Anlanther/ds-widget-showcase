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
import type { ControlsState } from "../models/notification-preferences.model";

@Component({
    selector: "app-controls",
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
    templateUrl: "./controls.html",
    styleUrl: "./controls.scss",
})
export class Controls {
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
        this.showcaseState.selectWidgetState<ControlsState>(
            this.widgetId,
            this.workspaceId,
        );

    protected readonly priority = linkedSignal<
        ControlsState | undefined,
        string
    >({
        source: this.hostState,
        computation: (state) => state?.priority ?? CONTROLS_DEFAULTS.priority,
        debugName: "controlsWidget.priority",
    });
    protected readonly channel = linkedSignal<
        ControlsState | undefined,
        string
    >({
        source: this.hostState,
        computation: (state) => state?.channel ?? CONTROLS_DEFAULTS.channel,
        debugName: "controlsWidget.channel",
    });
    protected readonly threshold = linkedSignal<
        ControlsState | undefined,
        number
    >({
        source: this.hostState,
        computation: (state) => state?.threshold ?? CONTROLS_DEFAULTS.threshold,
        debugName: "controlsWidget.threshold",
    });
    protected readonly digest = linkedSignal<
        ControlsState | undefined,
        boolean
    >({
        source: this.hostState,
        computation: (state) => state?.digest ?? CONTROLS_DEFAULTS.digest,
        debugName: "controlsWidget.digest",
    });
    protected readonly topics = linkedSignal<
        ControlsState | undefined,
        readonly string[]
    >({
        source: this.hostState,
        computation: (state) => [
            ...(state?.topics ?? CONTROLS_DEFAULTS.topics),
        ],
        debugName: "controlsWidget.topics",
    });

    protected readonly priorityOptions = PRIORITY_OPTIONS;
    protected readonly channelOptions = CHANNEL_OPTIONS;
    protected readonly topicOptions = TOPIC_OPTIONS;
    protected readonly formatThreshold = (value: number): string => `${value}%`;
    protected readonly summary = computed(
        () => {
            const topics = this.topics();
            const topicText =
                topics.length === 0
                    ? "no topics"
                    : `${topics.length} ${topics.length === 1 ? "topic" : "topics"}`;
            const digestText = this.digest() ? "digest on" : "digest off";
            return `${this.priority()} priority - ${this.channel()} - ${topicText} - ${digestText}`;
        },
        { debugName: "controlsWidget.summary" },
    );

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
