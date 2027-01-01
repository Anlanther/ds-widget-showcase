import {
    Component,
    computed,
    effect,
    inject,
    input,
    linkedSignal,
    model,
    signal,
    untracked,
} from "@angular/core";
import { WIDGET_FEATURE_ACTIONS } from "@shared-state/shared-state";
import type {
    WidgetFeatureAction,
    WidgetFeatureDefinition,
} from "@shared-state/shared-state";
import { DsBanner, DsButton, DsIconButton } from "@design-system/ui";
import { DsInput, DsSelect, DsToggle } from "@design-system/forms";
import type { DsSelectOption, DsSelectValue } from "@design-system/forms";
import { DsInline, DsStack } from "@design-system/layout";
import { DsDialog } from "@design-system/overlays";
import {
    USER_ROLE_LABELS,
    type UserRole,
} from "../../../../core/state/access.model";
import { AccessPolicyStore } from "../../../../core/state/access-policy.store";
import type {
    AccessPolicy,
    AccessPolicyResource,
    AccessPolicyRule,
    RestrictedAccessLevel,
    WidgetFeatureActionSelector,
    WidgetFeaturePolicy,
} from "../../../../core/state/access-policy.model";
import {
    accessPolicyId,
    accessPolicyResourceLabel,
} from "../../../../core/state/access-policy.model";

type RuleTargetKind = "role" | "group";
type EditorScope = "app" | "workspace" | "widget";

@Component({
    selector: "app-access-editor-dialog",
    imports: [
        DsBanner,
        DsButton,
        DsDialog,
        DsIconButton,
        DsInline,
        DsInput,
        DsSelect,
        DsStack,
        DsToggle,
    ],
    templateUrl: "./access-editor-dialog.html",
    styleUrl: "./access-editor-dialog.scss",
})
export class AccessEditorDialog {
    private readonly store = inject(AccessPolicyStore);

    readonly open = model(false);
    readonly appId = input.required<string>();
    readonly workspaceKey = input<string | undefined>(undefined);

    protected readonly saving = this.store.saving;
    protected readonly storeError = this.store.error;
    protected readonly validationError = signal<string | null>(null);

    protected readonly scope = linkedSignal<string | undefined, EditorScope>({
        source: () => this.workspaceKey(),
        computation: (workspaceKey) => (workspaceKey ? "workspace" : "app"),
        debugName: "accessEditorDialog.scope",
    });
    protected readonly scopeOptions: readonly DsSelectOption[] = [
        { value: "app", label: "App" },
        { value: "workspace", label: "Workspace" },
        { value: "widget", label: "Widget" },
    ];
    private readonly appTarget = computed(() =>
        this.store.targets().apps.find((app) => app.id === this.appId()),
    );
    protected readonly workspaceOptions = computed<readonly DsSelectOption[]>(
        () =>
            (this.appTarget()?.workspaces ?? []).map((workspace) => ({
                value: workspace.key,
                label: workspace.label,
            })),
        { debugName: "accessEditorDialog.workspaceOptions" },
    );
    protected readonly widgetTypeOptions = computed<readonly DsSelectOption[]>(
        () =>
            this.store.targets().widgetTypes.map((widgetType) => ({
                value: widgetType,
                label: widgetType,
            })),
        { debugName: "accessEditorDialog.widgetTypeOptions" },
    );
    protected readonly selectedWorkspaceKey = linkedSignal<
        {
            readonly initial: string | undefined;
            readonly options: readonly DsSelectOption[];
        },
        string | null
    >({
        source: () => ({
            initial: this.workspaceKey(),
            options: this.workspaceOptions(),
        }),
        computation: (source, previous) => {
            const previousValue = previous?.value ?? null;
            if (
                previousValue &&
                source.options.some((option) => option.value === previousValue)
            ) {
                return previousValue;
            }
            if (
                source.initial &&
                source.options.some((option) => option.value === source.initial)
            ) {
                return source.initial;
            }
            return source.options[0]?.value ?? null;
        },
        debugName: "accessEditorDialog.selectedWorkspaceKey",
    });
    protected readonly selectedWidgetType = linkedSignal<
        readonly DsSelectOption[],
        string | null
    >({
        source: () => this.widgetTypeOptions(),
        computation: (options, previous) => {
            const previousValue = previous?.value ?? null;
            if (
                previousValue &&
                options.some((option) => option.value === previousValue)
            ) {
                return previousValue;
            }
            return options[0]?.value ?? null;
        },
        debugName: "accessEditorDialog.selectedWidgetType",
    });
    protected readonly resource = computed<AccessPolicyResource | undefined>(
        () => {
            const appId = this.appId();
            const scope = this.scope();
            if (scope === "app") {
                return { kind: "app", appId };
            }
            const workspaceKey = this.selectedWorkspaceKey();
            if (!workspaceKey) {
                return undefined;
            }
            if (scope === "workspace") {
                return { kind: "workspace", appId, workspaceKey };
            }
            const widgetType = this.selectedWidgetType();
            return widgetType
                ? { kind: "widget", widgetType, appId, workspaceKey }
                : undefined;
        },
        { debugName: "accessEditorDialog.resource" },
    );
    protected readonly title = computed(() => {
        switch (this.scope()) {
            case "app":
                return "App access";
            case "workspace":
                return "Workspace access";
            case "widget":
                return "Widget access";
        }
    });
    protected readonly description = computed(() => {
        const resource = this.resource();
        if (!resource) {
            return "Select a workspace and widget type to configure access and feature permissions.";
        }
        return `Configure visibility, read-only, lock, and feature permissions for ${accessPolicyResourceLabel(resource, this.store.targets().apps)}.`;
    });
    protected readonly currentPolicy = computed<AccessPolicy | undefined>(
        () => {
            const resource = this.resource();
            return resource ? this.store.policyFor(resource) : undefined;
        },
    );

    protected readonly audienceEnabled = signal(false);
    protected readonly audienceRoles = signal<readonly UserRole[]>([]);
    protected readonly audienceGroups = signal<readonly string[]>([]);
    protected readonly audienceReason = signal("");
    protected readonly rules = signal<readonly AccessPolicyRule[]>([]);
    protected readonly widgetFeatures = signal<
        Readonly<Record<string, WidgetFeaturePolicy>>
    >({});

    protected readonly newRuleLevel = signal<RestrictedAccessLevel>("readOnly");
    protected readonly newTargetKind = signal<RuleTargetKind>("role");
    protected readonly newTargetValue = signal<string | null>(null);
    protected readonly newRuleReason = signal("");

    protected readonly levelOptions: readonly DsSelectOption[] = [
        { value: "readOnly", label: "Read-only" },
        { value: "locked", label: "Locked" },
        { value: "hidden", label: "Hidden" },
    ];
    protected readonly targetKindOptions: readonly DsSelectOption[] = [
        { value: "role", label: "Role" },
        { value: "group", label: "Group" },
    ];
    protected readonly roleOptions = computed<readonly DsSelectOption[]>(() =>
        this.store.principals().roles.map((role) => ({
            value: role,
            label: USER_ROLE_LABELS[role],
        })),
    );
    protected readonly groupOptions = computed<readonly DsSelectOption[]>(() =>
        this.store.principals().groups.map((group) => ({
            value: group,
            label: group,
        })),
    );
    protected readonly targetOptions = computed<readonly DsSelectOption[]>(
        () =>
            this.newTargetKind() === "role"
                ? this.roleOptions()
                : this.groupOptions(),
    );
    protected readonly featureDefinitions = computed<
        readonly WidgetFeatureDefinition[]
    >(() => {
        if (this.scope() !== "widget") {
            return [];
        }
        const widgetType = this.selectedWidgetType();
        return widgetType
            ? (this.store.targets().features?.[widgetType] ?? [])
            : [];
    });
    protected readonly adminWarning = computed(() => {
        if (
            this.audienceEnabled() &&
            !this.audienceRoles().includes("workspace-admin")
        ) {
            return "This audience excludes workspace admins. Only matching roles or groups will still see this resource.";
        }
        if (
            this.rules().some((rule) =>
                (rule.roles ?? []).includes("workspace-admin"),
            ) ||
            Object.values(this.widgetFeatures()).some((feature) =>
                Object.values(feature.actions ?? {}).some((selector) =>
                    (selector.roles ?? []).includes("workspace-admin"),
                ),
            )
        ) {
            return "A restriction targets workspace admins. Use the app or workspace access controls to undo it if needed.";
        }
        return undefined;
    });

    constructor() {
        effect(
            () => {
                if (!this.open()) {
                    return;
                }
                if (!this.store.loaded()) {
                    return;
                }
                this.store.revision();
                const resource = this.resource();
                const policy = resource
                    ? this.store.policyFor(resource)
                    : undefined;
                untracked(() => this.loadFromPolicy(policy));
            },
            { debugName: "accessEditorDialog.sync" },
        );
    }

    protected onOpenChange(open: boolean): void {
        this.open.set(open);
    }

    protected onScopeChange(value: DsSelectValue): void {
        if (value === "app" || value === "workspace" || value === "widget") {
            this.scope.set(value);
        }
    }

    protected onWorkspaceChange(value: DsSelectValue): void {
        if (typeof value === "string") {
            this.selectedWorkspaceKey.set(value);
        }
    }

    protected onWidgetTypeChange(value: DsSelectValue): void {
        if (typeof value === "string") {
            this.selectedWidgetType.set(value);
        }
    }

    protected onAudienceRolesChange(value: DsSelectValue): void {
        this.audienceRoles.set(
            Array.isArray(value)
                ? value.filter(
                      (item): item is UserRole => item in USER_ROLE_LABELS,
                  )
                : [],
        );
    }

    protected onAudienceGroupsChange(value: DsSelectValue): void {
        this.audienceGroups.set(
            Array.isArray(value)
                ? value.filter(
                      (item): item is string => typeof item === "string",
                  )
                : [],
        );
    }

    protected onNewLevelChange(value: DsSelectValue): void {
        if (value === "readOnly" || value === "locked" || value === "hidden") {
            this.newRuleLevel.set(value);
        }
    }

    protected onTargetKindChange(value: DsSelectValue): void {
        if (value === "role" || value === "group") {
            this.newTargetKind.set(value);
            this.newTargetValue.set(null);
        }
    }

    protected onTargetValueChange(value: DsSelectValue): void {
        this.newTargetValue.set(typeof value === "string" ? value : null);
    }

    protected addRule(): void {
        const value = this.newTargetValue();
        if (!value) {
            return;
        }
        const kind = this.newTargetKind();
        const reason = this.newRuleReason().trim();
        const rule: AccessPolicyRule =
            kind === "role"
                ? {
                      level: this.newRuleLevel(),
                      roles: [value as UserRole],
                      ...(reason ? { reason } : {}),
                  }
                : {
                      level: this.newRuleLevel(),
                      groups: [value],
                      ...(reason ? { reason } : {}),
                  };
        this.rules.update((rules) => [...rules, rule]);
        this.newTargetValue.set(null);
        this.newRuleReason.set("");
    }

    protected removeRule(index: number): void {
        this.rules.update((rules) =>
            rules.filter((_, itemIndex) => itemIndex !== index),
        );
    }

    protected roleLabel(role: string): string {
        return role in USER_ROLE_LABELS
            ? USER_ROLE_LABELS[role as UserRole]
            : role;
    }

    protected ruleTargetLabel(rule: AccessPolicyRule): string {
        const roles = (rule.roles ?? []).map((role) => this.roleLabel(role));
        const groups = rule.groups ?? [];
        return [...roles, ...groups].join(", ");
    }

    protected featureActions(
        feature: WidgetFeatureDefinition,
    ): readonly WidgetFeatureAction[] {
        return feature.actions?.length
            ? feature.actions
            : WIDGET_FEATURE_ACTIONS;
    }

    protected featurePolicy(featureKey: string): WidgetFeaturePolicy {
        return this.widgetFeatures()[featureKey] ?? { enabled: true };
    }

    protected isFeatureEnabled(featureKey: string): boolean {
        return this.featurePolicy(featureKey).enabled !== false;
    }

    protected featureActionRoles(
        featureKey: string,
        action: WidgetFeatureAction,
    ): readonly UserRole[] {
        return this.featurePolicy(featureKey).actions?.[action]?.roles ?? [];
    }

    protected featureActionGroups(
        featureKey: string,
        action: WidgetFeatureAction,
    ): readonly string[] {
        return this.featurePolicy(featureKey).actions?.[action]?.groups ?? [];
    }

    protected onFeatureEnabledChange(
        featureKey: string,
        enabled: boolean,
    ): void {
        this.updateFeature(featureKey, (policy) => ({ ...policy, enabled }));
    }

    protected onFeatureActionRolesChange(
        featureKey: string,
        action: WidgetFeatureAction,
        value: DsSelectValue,
    ): void {
        const roles = Array.isArray(value)
            ? value.filter((item): item is UserRole => item in USER_ROLE_LABELS)
            : [];
        const current = this.featurePolicy(featureKey).actions?.[action] ?? {};
        this.updateFeatureAction(featureKey, action, { ...current, roles });
    }

    protected onFeatureActionGroupsChange(
        featureKey: string,
        action: WidgetFeatureAction,
        value: DsSelectValue,
    ): void {
        const groups = Array.isArray(value)
            ? value.filter((item): item is string => typeof item === "string")
            : [];
        const current = this.featurePolicy(featureKey).actions?.[action] ?? {};
        this.updateFeatureAction(featureKey, action, { ...current, groups });
    }

    protected async onSave(): Promise<void> {
        this.validationError.set(null);
        const resource = this.resource();
        if (!resource) {
            this.validationError.set(
                "Select a workspace and widget type before saving.",
            );
            return;
        }
        const enabled = this.audienceEnabled();
        const roles = this.audienceRoles();
        const groups = this.audienceGroups();
        if (enabled && roles.length === 0 && groups.length === 0) {
            this.validationError.set(
                "Select at least one role or group for the audience, or turn off audience restriction.",
            );
            return;
        }
        const policy: AccessPolicy = {
            id: accessPolicyId(resource),
            resource,
            ...(enabled
                ? {
                      visibleTo: {
                          ...(roles.length ? { roles } : {}),
                          ...(groups.length ? { groups } : {}),
                      },
                  }
                : {}),
            ...(this.audienceReason().trim()
                ? { audienceReason: this.audienceReason().trim() }
                : {}),
            rules: this.rules(),
            ...(resource.kind === "widget"
                ? buildFeaturesPayload(this.widgetFeatures())
                : {}),
        };
        if (await this.store.savePolicy(policy)) {
            this.open.set(false);
        }
    }

    protected async onClear(): Promise<void> {
        this.validationError.set(null);
        const policy = this.currentPolicy();
        if (!policy) {
            this.resetFields();
            return;
        }
        if (await this.store.removePolicy(policy.id)) {
            this.open.set(false);
        }
    }

    protected onCancel(): void {
        this.open.set(false);
    }

    private loadFromPolicy(policy: AccessPolicy | undefined): void {
        this.validationError.set(null);
        this.audienceEnabled.set(Boolean(policy?.visibleTo));
        this.audienceRoles.set(policy?.visibleTo?.roles ?? []);
        this.audienceGroups.set(policy?.visibleTo?.groups ?? []);
        this.audienceReason.set(policy?.audienceReason ?? "");
        this.rules.set(policy?.rules ?? []);
        this.widgetFeatures.set(policy?.features ?? {});
        this.newRuleLevel.set("readOnly");
        this.newTargetKind.set("role");
        this.newTargetValue.set(null);
        this.newRuleReason.set("");
    }

    private resetFields(): void {
        this.loadFromPolicy(undefined);
    }

    private updateFeature(
        featureKey: string,
        updater: (policy: WidgetFeaturePolicy) => WidgetFeaturePolicy,
    ): void {
        this.widgetFeatures.update((features) => ({
            ...features,
            [featureKey]: updater(features[featureKey] ?? { enabled: true }),
        }));
    }

    private updateFeatureAction(
        featureKey: string,
        action: WidgetFeatureAction,
        selector: WidgetFeatureActionSelector,
    ): void {
        this.updateFeature(featureKey, (policy) => {
            const actions = { ...(policy.actions ?? {}) };
            const cleaned: WidgetFeatureActionSelector = {
                ...(selector.roles?.length ? { roles: selector.roles } : {}),
                ...(selector.groups?.length ? { groups: selector.groups } : {}),
            };
            if (Object.keys(cleaned).length > 0) {
                actions[action] = cleaned;
            } else {
                delete actions[action];
            }
            return {
                enabled: policy.enabled,
                ...(Object.keys(actions).length > 0 ? { actions } : {}),
            };
        });
    }
}

function buildFeaturesPayload(
    features: Readonly<Record<string, WidgetFeaturePolicy>>,
): Pick<AccessPolicy, "features"> {
    const result: Record<string, WidgetFeaturePolicy> = {};
    for (const [key, policy] of Object.entries(features)) {
        const actions: Partial<
            Record<WidgetFeatureAction, WidgetFeatureActionSelector>
        > = {};
        for (const [action, selector] of Object.entries(policy.actions ?? {})) {
            if (
                !(WIDGET_FEATURE_ACTIONS as readonly string[]).includes(action)
            ) {
                continue;
            }
            const cleaned: WidgetFeatureActionSelector = {
                ...(selector?.roles?.length ? { roles: selector.roles } : {}),
                ...(selector?.groups?.length
                    ? { groups: selector.groups }
                    : {}),
            };
            if (Object.keys(cleaned).length > 0) {
                actions[action as WidgetFeatureAction] = cleaned;
            }
        }
        const enabled = policy.enabled !== false;
        if (!enabled || Object.keys(actions).length > 0) {
            result[key] = {
                enabled,
                ...(Object.keys(actions).length > 0 ? { actions } : {}),
            };
        }
    }
    return Object.keys(result).length > 0 ? { features: result } : {};
}
