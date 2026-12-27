import { Component, computed, inject } from "@angular/core";
import { Router } from "@angular/router";
import {
    DS_THEMES,
    DsAvatar,
    DsColorScheme,
    DsDesignSystemService,
    isDsThemeId,
    type DsDensity,
    type DsThemeId,
} from "@design-system/ui";
import {
    DsMenu,
    DsMenuHeader,
    DsMenuItem,
    DsSnackbarService,
} from "@design-system/overlays";
import { DsChip } from "@design-system/forms";
import { AccessService } from "../../../core/state/access.service";
import { AuthService } from "../../../core/state/auth.service";
import { DesignSystemPreferencesService } from "../../../core/state/design-system-preferences.service";
import { buildSessionSummary } from "../../utils/shell-menu-items";

const SHELL_SIZE_MENU_ITEMS: readonly DsMenuItem[] = [
    {
        id: "sm",
        label: "Small",
        description: "Compact spacing and controls",
        meta: "16px",
    },
    {
        id: "md",
        label: "Normal",
        description: "Balanced default spacing",
        meta: "24px",
    },
    {
        id: "lg",
        label: "Large",
        description: "Comfortable, roomy spacing",
        meta: "32px",
    },
];

const SHELL_THEME_MENU_ITEMS: readonly DsMenuItem[] = DS_THEMES.map(
    (theme) => ({
        id: theme.id,
        label: theme.label,
        description: theme.description,
        meta: theme.id,
    }),
);

const THEME_MENU_ID_PREFIX = "theme:";
const DENSITY_MENU_ID_PREFIX = "density:";

type ShellUserMenuSelection =
    | { readonly kind: "theme"; readonly themeId: DsThemeId }
    | { readonly kind: "toggle-color-scheme" }
    | { readonly kind: "density"; readonly densityId: DsDensity }
    | { readonly kind: "logout" }
    | { readonly kind: "unknown" };

function isDsDensity(value: string): value is DsDensity {
    return value === "sm" || value === "md" || value === "lg";
}

function buildUserMenuItems(
    themeId: DsThemeId,
    density: DsDensity,
    darkMode: boolean,
): readonly DsMenuItem[] {
    return [
        ...SHELL_THEME_MENU_ITEMS.map((item, index) => ({
            ...item,
            id: `${THEME_MENU_ID_PREFIX}${item.id}`,
            icon: item.id === themeId ? "check" : "palette",
            separatorBefore: index === 0,
        })),
        {
            id: "toggle-color-scheme",
            label: "Dark mode",
            icon: "moon",
            checked: darkMode,
            closeOnSelect: false,
            separatorBefore: true,
        },
        ...SHELL_SIZE_MENU_ITEMS.map((item, index) => ({
            ...item,
            id: `${DENSITY_MENU_ID_PREFIX}${item.id}`,
            icon: item.id === density ? "check" : "sliders",
            separatorBefore: index === 0,
        })),
        {
            id: "logout",
            label: "Log out",
            description: "Return to the authorize page",
            icon: "x",
            danger: true,
            separatorBefore: true,
        },
    ];
}

function parseSelection(id: string): ShellUserMenuSelection {
    if (id.startsWith(THEME_MENU_ID_PREFIX)) {
        const themeId = id.slice(THEME_MENU_ID_PREFIX.length);
        return isDsThemeId(themeId)
            ? { kind: "theme", themeId }
            : { kind: "unknown" };
    }
    if (id === "toggle-color-scheme") {
        return { kind: "toggle-color-scheme" };
    }
    if (id.startsWith(DENSITY_MENU_ID_PREFIX)) {
        const densityId = id.slice(DENSITY_MENU_ID_PREFIX.length);
        return isDsDensity(densityId)
            ? { kind: "density", densityId }
            : { kind: "unknown" };
    }
    if (id === "logout") {
        return { kind: "logout" };
    }
    return { kind: "unknown" };
}

function themeLabel(themeId: DsThemeId): string {
    return DS_THEMES.find((option) => option.id === themeId)?.label ?? themeId;
}

function sizeMenuItem(densityId: DsDensity): DsMenuItem | undefined {
    return SHELL_SIZE_MENU_ITEMS.find((option) => option.id === densityId);
}

@Component({
    selector: "app-shell-user-menu",
    imports: [DsMenu, DsMenuHeader, DsChip, DsAvatar],
    templateUrl: "./shell-user-menu.html",
    styleUrl: "./shell-user-menu.scss",
})
export class ShellUserMenu {
    private readonly designSystem = inject(DsDesignSystemService);
    private readonly preferences = inject(DesignSystemPreferencesService);
    private readonly access = inject(AccessService);
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);
    private readonly snackbar = inject(DsSnackbarService);

    protected readonly heading = computed(
        () => this.auth.user()?.name ?? "Account",
        { debugName: "shellUserMenu.heading" },
    );
    protected readonly sessionSummary = computed(
        () => buildSessionSummary(this.access.role(), this.auth.groups()),
        { debugName: "shellUserMenu.sessionSummary" },
    );
    private readonly isDarkMode = computed(
        () => this.designSystem.colorScheme() === "dark",
        { debugName: "shellUserMenu.isDarkMode" },
    );
    protected readonly items = computed<readonly DsMenuItem[]>(
        () =>
            buildUserMenuItems(
                this.designSystem.theme(),
                this.designSystem.density(),
                this.isDarkMode(),
            ),
        { debugName: "shellUserMenu.items" },
    );

    protected onItemSelect(item: DsMenuItem): void {
        const selection = parseSelection(item.id);
        if (selection.kind === "theme") {
            this.preferences.setTheme(selection.themeId);
            this.showFeedback(
                `Token library set to ${themeLabel(selection.themeId)}`,
            );
            return;
        }
        if (selection.kind === "toggle-color-scheme") {
            this.toggleColorScheme();
            return;
        }
        if (selection.kind === "density") {
            const size = sizeMenuItem(selection.densityId);
            if (!size) {
                return;
            }
            this.preferences.setDensity(selection.densityId);
            this.showFeedback(
                `Component size set to ${size.label} (${size.meta})`,
            );
            return;
        }
        if (selection.kind === "logout") {
            void this.logout();
        }
    }

    private toggleColorScheme(): void {
        const nextScheme: DsColorScheme = this.isDarkMode() ? "light" : "dark";
        this.preferences.setColorScheme(nextScheme);
        this.showFeedback(
            nextScheme === "dark" ? "Dark mode enabled" : "Light mode enabled",
        );
    }

    private showFeedback(message: string): void {
        this.snackbar.show(message);
    }

    private async logout(): Promise<void> {
        const target = await this.auth.logout(this.router.url);
        await this.router.navigateByUrl(target);
    }
}
