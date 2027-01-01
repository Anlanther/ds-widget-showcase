import {
    Component,
    computed,
    input,
} from "@angular/core";
import { DsIconSize } from '@design-system/tokens';

const SPINNER_SIZES: readonly DsIconSize[] = ["xs", "sm", "md", "lg", "xl"];

/** Accessible rotation spinner for compact inline loading states. */
@Component({
    selector: "ds-spinner",
    templateUrl: './spinner.html',
    styleUrl: './spinner.scss',
    host: {
        role: "status",
        "[attr.aria-label]": "label()",
        "[style.--ds-spinner-size]": "sizeCss()",
    },
})
export class DsSpinner {
    /** Icon size token, pixel value, or CSS length; defaults to the medium icon size token. */
    readonly size = input<DsIconSize | number | string | undefined>(undefined);
    /** Accessible label exposed with role status; default Loading. */
    readonly label = input<string>("Loading");

    protected readonly sizeCss = computed(() => {
        const size = this.size();
        if (size === undefined || size === null) {
            return null;
        }
        if (typeof size === "number") {
            return `${size}px`;
        }
        if (SPINNER_SIZES.includes(size as DsIconSize)) {
            return `var(--ds-icon-size-${size})`;
        }
        return /^\d+(\.\d+)?$/.test(size) ? `${size}px` : size;
    });
}
