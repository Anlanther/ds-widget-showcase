import type { HostWidgetDialogOpenPayload } from "@interop/interop";
import type {
    WidgetDialogInputs,
    WidgetFeatureAccess,
} from "@shared-state/shared-state";
import type { WorkspaceWidget } from "../../models/workbench.model";

export interface WidgetDialogSize {
    readonly width: number;
    readonly height: number;
}

export interface WidgetDialogInstance {
    readonly id: string;
    readonly widgetId: string;
    readonly appId: string;
    readonly workspaceId: string;
    readonly widgetType: string;
    readonly title: string;
    readonly widget: WorkspaceWidget;
    readonly dialog: WidgetDialogInputs;
    readonly width: number;
    readonly height: number;
    readonly maximized: boolean;
    readonly movable: boolean;
    readonly confirmClose: boolean;
    readonly readOnly: boolean;
    readonly features: Readonly<Record<string, WidgetFeatureAccess>>;
}

export interface NormalizedWidgetDialogRequest {
    readonly widgetType: string;
    readonly title?: string;
    readonly context: Readonly<Record<string, string>>;
    readonly size?: WidgetDialogSize;
    readonly movable?: boolean;
    readonly confirmClose?: boolean;
}

export type WidgetDialogRequestValidation =
    | { readonly ok: true; readonly value: NormalizedWidgetDialogRequest }
    | { readonly ok: false; readonly reason: string };

export const WIDGET_DIALOG_DEFAULT_SIZE: WidgetDialogSize = {
    width: 760,
    height: 560,
};

export const WIDGET_DIALOG_MIN_WIDTH = 320;
export const WIDGET_DIALOG_MIN_HEIGHT = 240;
export const WIDGET_DIALOG_MAX_WIDTH = 2400;
export const WIDGET_DIALOG_MAX_HEIGHT = 1800;
export const WIDGET_DIALOG_MAX_TITLE_LENGTH = 120;
export const WIDGET_DIALOG_MAX_CONTEXT_ENTRIES = 32;
export const WIDGET_DIALOG_MAX_CONTEXT_KEY_LENGTH = 64;
export const WIDGET_DIALOG_MAX_CONTEXT_VALUE_LENGTH = 2048;

function clamp(value: number, minimum: number, maximum: number): number {
    return Math.min(Math.max(value, minimum), maximum);
}

export function clampWidgetDialogSize(
    size: WidgetDialogSize,
): WidgetDialogSize {
    return {
        width: Math.round(
            clamp(size.width, WIDGET_DIALOG_MIN_WIDTH, WIDGET_DIALOG_MAX_WIDTH),
        ),
        height: Math.round(
            clamp(
                size.height,
                WIDGET_DIALOG_MIN_HEIGHT,
                WIDGET_DIALOG_MAX_HEIGHT,
            ),
        ),
    };
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

type ContextValidation =
    | { readonly ok: true; readonly context: Readonly<Record<string, string>> }
    | { readonly ok: false; readonly reason: string };

type SizeValidation =
    | { readonly ok: true; readonly size?: WidgetDialogSize }
    | { readonly ok: false; readonly reason: string };

function validateContext(raw: unknown): ContextValidation {
    if (raw === undefined) {
        return { ok: true, context: {} };
    }
    if (!isPlainRecord(raw)) {
        return {
            ok: false,
            reason: "Widget dialog context must be a map of string values.",
        };
    }
    const entries = Object.entries(raw);
    if (entries.length > WIDGET_DIALOG_MAX_CONTEXT_ENTRIES) {
        return {
            ok: false,
            reason: `Widget dialog context must have ${WIDGET_DIALOG_MAX_CONTEXT_ENTRIES} entries or fewer.`,
        };
    }
    const context: Record<string, string> = {};
    for (const [rawKey, value] of entries) {
        const key = rawKey.trim();
        if (!key) {
            return {
                ok: false,
                reason: "Widget dialog context keys must be non-empty.",
            };
        }
        if (key.length > WIDGET_DIALOG_MAX_CONTEXT_KEY_LENGTH) {
            return {
                ok: false,
                reason: `Widget dialog context keys must be ${WIDGET_DIALOG_MAX_CONTEXT_KEY_LENGTH} characters or fewer.`,
            };
        }
        if (typeof value !== "string") {
            return {
                ok: false,
                reason: `Widget dialog context value for "${key}" must be a string.`,
            };
        }
        if (value.length > WIDGET_DIALOG_MAX_CONTEXT_VALUE_LENGTH) {
            return {
                ok: false,
                reason: `Widget dialog context values must be ${WIDGET_DIALOG_MAX_CONTEXT_VALUE_LENGTH} characters or fewer.`,
            };
        }
        context[key] = value;
    }
    return { ok: true, context };
}

function validateSize(raw: unknown): SizeValidation {
    if (raw === undefined) {
        return { ok: true };
    }
    if (!isPlainRecord(raw)) {
        return {
            ok: false,
            reason: "Widget dialog size must contain finite positive dimensions.",
        };
    }
    const width = raw["width"];
    const height = raw["height"];
    if (
        typeof width !== "number" ||
        typeof height !== "number" ||
        !Number.isFinite(width) ||
        !Number.isFinite(height) ||
        width <= 0 ||
        height <= 0
    ) {
        return {
            ok: false,
            reason: "Widget dialog size must contain finite positive dimensions.",
        };
    }
    return { ok: true, size: { width, height } };
}

export function validateWidgetDialogRequest(
    request: HostWidgetDialogOpenPayload,
): WidgetDialogRequestValidation {
    if (!isPlainRecord(request)) {
        return { ok: false, reason: "Widget dialog request is required." };
    }
    const rawWidgetType = request["widgetType"];
    const widgetType =
        typeof rawWidgetType === "string" ? rawWidgetType.trim() : "";
    if (!widgetType) {
        return {
            ok: false,
            reason: "Widget dialog requires a widget type.",
        };
    }

    const rawTitle = (request as { readonly title?: unknown }).title;
    if (rawTitle !== undefined && typeof rawTitle !== "string") {
        return { ok: false, reason: "Widget dialog title must be a string." };
    }
    const title = typeof rawTitle === "string" ? rawTitle.trim() : "";
    if (title.length > WIDGET_DIALOG_MAX_TITLE_LENGTH) {
        return {
            ok: false,
            reason: `Widget dialog title must be ${WIDGET_DIALOG_MAX_TITLE_LENGTH} characters or fewer.`,
        };
    }

    const contextResult = validateContext(
        (request as { readonly context?: unknown }).context,
    );
    if (!contextResult.ok) {
        return contextResult;
    }

    const sizeResult = validateSize(
        (request as { readonly size?: unknown }).size,
    );
    if (!sizeResult.ok) {
        return sizeResult;
    }

    const rawMovable = (request as { readonly movable?: unknown }).movable;
    if (rawMovable !== undefined && typeof rawMovable !== "boolean") {
        return {
            ok: false,
            reason: "Widget dialog movable must be a boolean.",
        };
    }
    const rawConfirmClose = (request as { readonly confirmClose?: unknown })
        .confirmClose;
    if (rawConfirmClose !== undefined && typeof rawConfirmClose !== "boolean") {
        return {
            ok: false,
            reason: "Widget dialog confirmClose must be a boolean.",
        };
    }

    return {
        ok: true,
        value: {
            widgetType,
            ...(title ? { title } : {}),
            context: contextResult.context,
            ...(sizeResult.size ? { size: sizeResult.size } : {}),
            ...(rawMovable !== undefined ? { movable: rawMovable } : {}),
            ...(rawConfirmClose !== undefined
                ? { confirmClose: rawConfirmClose }
                : {}),
        },
    };
}
