import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    signal,
} from "@angular/core";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    DsCardIconTone,
} from "@design-system/ui";
import { DsToggle } from "@design-system/ui/forms";
import { DsDivider } from "@design-system/ui/layout";

interface ToggleItem {
    readonly id: string;
    readonly label: string;
    readonly description: string;
    readonly defaultChecked: boolean;
}

const TOGGLES_BY_PRESET: Readonly<Record<string, readonly ToggleItem[]>> = {
    analytics: [
        {
            id: "page-views",
            label: "Page analytics",
            description: "Collect aggregate page views across the workspace.",
            defaultChecked: true,
        },
        {
            id: "session-replay",
            label: "Session replay",
            description: "Record anonymized session interactions for review.",
            defaultChecked: false,
        },
        {
            id: "cookies",
            label: "Preference cookies",
            description: "Store interface preferences on this device.",
            defaultChecked: true,
        },
    ],
    foundations: [
        {
            id: "auto-sync",
            label: "Auto-sync tokens",
            description:
                "Pull token updates from the design source automatically.",
            defaultChecked: true,
        },
        {
            id: "grid-overlay",
            label: "Show grid overlay",
            description: "Overlay an 8px rhythm grid on component previews.",
            defaultChecked: false,
        },
        {
            id: "strict-spacing",
            label: "Strict spacing",
            description: "Snap all spacing values to the active density scale.",
            defaultChecked: true,
        },
    ],
    roles: [
        {
            id: "two-factor",
            label: "Require two-factor",
            description:
                "Enforce two-factor authentication for privileged roles.",
            defaultChecked: true,
        },
        {
            id: "guest-invites",
            label: "Guest invitations",
            description: "Allow members to invite external guests.",
            defaultChecked: false,
        },
        {
            id: "approvals",
            label: "Approval workflow",
            description: "Require review before access changes take effect.",
            defaultChecked: true,
        },
    ],
};

@Component({
    selector: "app-settings-widget",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsBadge,
        DsButton,
        DsDivider,
        DsToggle,
    ],
    templateUrl: "./settings-widget.html",
    styleUrl: "./settings-widget.scss",
})
export class SettingsWidget {
    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly preset = input<string | undefined>(undefined);

    protected readonly overrides = signal<Record<string, boolean>>({});
    protected readonly baseToggles = computed(
        () =>
            TOGGLES_BY_PRESET[this.preset() ?? "analytics"] ??
            TOGGLES_BY_PRESET["analytics"],
    );
    protected readonly toggles = computed(() => {
        const overrides = this.overrides();
        return this.baseToggles().map((toggle) => ({
            ...toggle,
            checked: overrides[toggle.id] ?? toggle.defaultChecked,
        }));
    });
    protected readonly enabledCount = computed(
        () => this.toggles().filter((toggle) => toggle.checked).length,
    );

    protected onChanged(id: string, checked: boolean): void {
        this.overrides.update((current) => ({ ...current, [id]: checked }));
    }

    protected reset(): void {
        this.overrides.set({});
    }
}
