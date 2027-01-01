import {
    Component,
    computed,
    effect,
    inject,
    input,
    model,
    signal,
    untracked,
} from "@angular/core";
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
} from "../../../../core/state/access-policy.model";
import {
    accessPolicyId,
    accessPolicyResourceLabel,
} from "../../../../core/state/access-policy.model";

type RuleTargetKind = "role" | "group";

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

    protected readonly resource = computed<AccessPolicyResource>(() => {
        const appId = this.appId();
        const workspaceKey = this.workspaceKey();
        return workspaceKey
            ? { kind: "workspace", appId, workspaceKey }
            : { kind: "app", appId };
    });
    protected readonly title = computed(() =>
        this.workspaceKey() ? "Workspace access" : "App access",
    );
    protected readonly description = computed(
        () =>
            `Configure visibility, read-only, and lock rules for ${accessPolicyResourceLabel(this.resource(), this.store.targets().apps)}.`,
    );
    protected readonly currentPolicy = computed<AccessPolicy | undefined>(() =>
        this.store.policyFor(this.resource()),
    );

    protected readonly audienceEnabled = signal(false);
    protected readonly audienceRoles = signal<readonly UserRole[]>([]);
    protected readonly audienceGroups = signal<readonly string[]>([]);
    protected readonly audienceReason = signal("");
    protected readonly rules = signal<readonly AccessPolicyRule[]>([]);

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
                this.resource();
                const policy = this.store.policyFor(this.resource());
                untracked(() => this.loadFromPolicy(policy));
            },
            { debugName: "accessEditorDialog.sync" },
        );
    }

    protected onOpenChange(open: boolean): void {
        this.open.set(open);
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

    protected async onSave(): Promise<void> {
        this.validationError.set(null);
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
            id: accessPolicyId(this.resource()),
            resource: this.resource(),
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
        this.newRuleLevel.set("readOnly");
        this.newTargetKind.set("role");
        this.newTargetValue.set(null);
        this.newRuleReason.set("");
    }

    private resetFields(): void {
        this.loadFromPolicy(undefined);
    }
}
