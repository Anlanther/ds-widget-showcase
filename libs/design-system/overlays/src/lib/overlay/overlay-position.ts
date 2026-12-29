import { DsOverlayPlacement } from "./overlay.types";

type BasePlacement = "top" | "bottom" | "left" | "right";
type Alignment = "start" | "end" | "center";

interface ParsedPlacement {
    readonly base: BasePlacement;
    readonly align: Alignment;
}

export function readTokenPixels(
    element: HTMLElement | null,
    token: string,
    fallback: number,
): number {
    if (!element && typeof document === "undefined") {
        return fallback;
    }
    const target = element ?? document.documentElement;
    if (!target) {
        return fallback;
    }
    const view = target.ownerDocument.defaultView;
    if (!view) {
        return fallback;
    }
    const raw = view.getComputedStyle(target).getPropertyValue(token).trim();
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
}

function parsePlacement(placement: DsOverlayPlacement): ParsedPlacement {
    const [base, align] = placement.split("-") as [BasePlacement, string?];
    return {
        base,
        align: align === "start" || align === "end" ? align : "center",
    };
}

function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), Math.max(min, max));
}

/**
 * Positions a fixed overlay container next to an anchor element.
 * Flips to the opposite side when the preferred side overflows the viewport.
 */
export function positionOverlay(
    container: HTMLElement,
    anchor: HTMLElement,
    placement: DsOverlayPlacement,
    offset: number,
    matchAnchorWidth: boolean,
): void {
    const document = container.ownerDocument;
    const view = document.defaultView;
    if (!view) {
        return;
    }

    const anchorRect = anchor.getBoundingClientRect();
    if (matchAnchorWidth) {
        container.style.minWidth = `${Math.round(anchorRect.width)}px`;
    }

    const panelRect = container.getBoundingClientRect();
    const panelWidth = panelRect.width;
    const panelHeight = panelRect.height;
    const viewportWidth =
        document.documentElement.clientWidth || view.innerWidth;
    const viewportHeight =
        document.documentElement.clientHeight || view.innerHeight;
    const margin = readTokenPixels(anchor, "--ds-space-2", 8);

    const parsed = parsePlacement(placement);
    let base = parsed.base;
    const align = parsed.align;

    // An anchor that is rendered or scrolled off-screen keeps its overlay
    // off-screen as well: no edge clamping and no flipping back into view.
    const anchorInViewX =
        anchorRect.right > 0 && anchorRect.left < viewportWidth;
    const anchorInViewY =
        anchorRect.bottom > 0 && anchorRect.top < viewportHeight;

    const spaceTop = anchorRect.top - margin;
    const spaceBottom = viewportHeight - anchorRect.bottom - margin;
    const spaceLeft = anchorRect.left - margin;
    const spaceRight = viewportWidth - anchorRect.right - margin;

    if (anchorInViewY) {
        if (
            base === "bottom" &&
            panelHeight > spaceBottom &&
            spaceTop > spaceBottom
        ) {
            base = "top";
        } else if (
            base === "top" &&
            panelHeight > spaceTop &&
            spaceBottom > spaceTop
        ) {
            base = "bottom";
        }
    }

    if (anchorInViewX) {
        if (
            base === "right" &&
            panelWidth > spaceRight &&
            spaceLeft > spaceRight
        ) {
            base = "left";
        } else if (
            base === "left" &&
            panelWidth > spaceLeft &&
            spaceRight > spaceLeft
        ) {
            base = "right";
        }
    }

    let top: number;
    let left: number;

    if (base === "top" || base === "bottom") {
        top =
            base === "bottom"
                ? anchorRect.bottom + offset
                : anchorRect.top - offset - panelHeight;
        left = alignHorizontal(anchorRect, panelWidth, align);
    } else {
        left =
            base === "right"
                ? anchorRect.right + offset
                : anchorRect.left - offset - panelWidth;
        top = alignVertical(anchorRect, panelHeight, align);
    }

    if (anchorInViewX) {
        left = clamp(left, margin, viewportWidth - panelWidth - margin);
    }
    if (anchorInViewY) {
        top = clamp(top, margin, viewportHeight - panelHeight - margin);
    }

    container.style.left = `${Math.round(left)}px`;
    container.style.top = `${Math.round(top)}px`;
}

function alignHorizontal(
    anchorRect: DOMRect,
    panelWidth: number,
    align: Alignment,
): number {
    if (align === "start") {
        return anchorRect.left;
    }
    if (align === "end") {
        return anchorRect.right - panelWidth;
    }
    return anchorRect.left + (anchorRect.width - panelWidth) / 2;
}

function alignVertical(
    anchorRect: DOMRect,
    panelHeight: number,
    align: Alignment,
): number {
    if (align === "start") {
        return anchorRect.top;
    }
    if (align === "end") {
        return anchorRect.bottom - panelHeight;
    }
    return anchorRect.top + (anchorRect.height - panelHeight) / 2;
}
