import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    input,
} from "@angular/core";
import { DsDesignSystemService } from "../../core/design-system.service";
import { DsIconSize } from '@design-system/tokens';

const ICON_SIZES: readonly DsIconSize[] = ["xs", "sm", "md", "lg", "xl"];

@Component({
    selector: "ds-icon",
    changeDetection: ChangeDetectionStrategy.OnPush,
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

    readonly name = input.required<string>();
    readonly size = input<DsIconSize | number | string | undefined>(undefined);
    readonly label = input<string | undefined>(undefined);
    readonly color = input<string | undefined>(undefined);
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
