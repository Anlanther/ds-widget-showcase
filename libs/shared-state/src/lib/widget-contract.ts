import type { DsBadgeVariant, DsCardIconTone } from "@design-system/ui";

/**
 * Header and frame chrome inputs the host supplies to every remote widget.
 */
export interface WidgetChromeInputs {
    readonly title: string;
    readonly subtitle?: string;
    readonly icon?: string;
    readonly iconTone: DsCardIconTone;
    readonly badge?: string;
    readonly badgeVariant: DsBadgeVariant;
    readonly tags: readonly string[];
    readonly cols: number;
    readonly rows: number;
    readonly manageable: boolean;
    readonly collapsible: boolean;
    readonly collapsed: boolean;
    readonly hideHeader: boolean;
    readonly transparentBackground: boolean;
}

/**
 * Identity of a widget instance inside a workspace.
 * Widgets key any persisted or lifted state by these values.
 */
export interface WidgetInstanceInputs {
    readonly widgetId: string;
    readonly workspaceId: string;
}

/**
 * Intent a widget sends to the host instead of mutating host-owned state.
 */
export type WidgetAction =
    | {
          readonly type: "notify";
          readonly message: string;
      }
    | {
          readonly type: "edit";
      }
    | {
          readonly type: "remove";
      }
    | {
          readonly type: "toggle-collapse";
      };

export type WidgetActionHandler = (action: WidgetAction) => void;

/**
 * Read-only context supplied when a widget renders inside a host-owned dialog.
 * Widgets treat it as optional and keep their standalone behavior when absent.
 */
export interface WidgetDialogInputs {
    readonly context: Readonly<Record<string, string>>;
}

/**
 * Complete input contract shared by the host remote loader and every widget remote.
 */
export interface WidgetHostInputs
    extends WidgetChromeInputs, WidgetInstanceInputs {
    /** Stable ID of the app (workbench tab) that hosts this widget instance. */
    readonly appId: string;
    readonly onAction: WidgetActionHandler;
    /** Present only when the widget is rendered inside a host-owned dialog. */
    readonly dialog?: WidgetDialogInputs;
}
