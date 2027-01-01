import {
    Component,
    computed,
    inject,
    input,
} from "@angular/core";
import { DsDesignSystemService } from "../../core/design-system.service";
import { DsIconSize } from '@design-system/tokens';

const ICON_SIZES: readonly DsIconSize[] = ["xs", "sm", "md", "lg", "xl"];

/** Registry-driven SVG icon rendered from the shared icon registry. */
@Component({
    selector: "ds-icon",
    templateUrl: './icon.html',
    styleUrl: './icon.scss',
    host: {
        "[style.--ds-icon-size]": "sizeCss()",
        "[style.color]": "color() ?? null",
        "[attr.role]": 'label() ? "img" : null',
        "[attr.aria-label]": "label() ?? null",
        "[attr.aria-hidden]": 'label() ? null : "true"',
    },
})
export class DsIcon {
    private readonly designSystem = inject(DsDesignSystemService);

    /** Icon registry key; unknown names warn once and render the fallback icon. */
    readonly name = input.required<string>();
    /** Icon size token, pixel value, or CSS length; surrounding spacing inherits density. */
    readonly size = input<DsIconSize | number | string | undefined>(undefined);
    /** Accessible label; when omitted the icon is aria-hidden. */
    readonly label = input<string | undefined>(undefined);
    /** CSS colour value; inherits by default. */
    readonly color = input<string | undefined>(undefined);
    /** SVG stroke width; default 1.75. */
    readonly strokeWidth = input<number>(1.75);

    protected readonly icon = computed(() =>
        this.designSystem.getIcon(this.name()),
    );

    protected readonly sizeCss = computed(() => {
        const size = this.size();
        if (size === undefined || size === null) {
            return null;
        }
        if (typeof size === "number") {
            return `${size}px`;
        }
        if (ICON_SIZES.includes(size as DsIconSize)) {
            return `var(--ds-icon-size-${size})`;
        }
        return /^\d+(\.\d+)?$/.test(size) ? `${size}px` : size;
    });
}
