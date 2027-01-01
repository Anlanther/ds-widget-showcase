import {
  Component,
  computed,
  input,
} from '@angular/core';
import { DsSize } from '@design-system/tokens';

export type DsProgressVariant = 'primary' | 'success' | 'warning' | 'danger';

/** Linear progress indicator with label, value display, and indeterminate mode. */
@Component({
  selector: 'ds-progress',
  templateUrl: './progress.html',
  styleUrl: './progress.scss',
  host: {
    role: 'progressbar',
    '[attr.aria-label]': 'ariaLabel() ?? label() ?? "Progress"',
    '[attr.aria-valuemin]': '0',
    '[attr.aria-valuemax]': 'max()',
    '[attr.aria-valuenow]': 'indeterminate() ? null : value()',
    '[attr.data-ds-density]': 'size() ?? null',
  },
})
export class DsProgress {
  /** Progress value clamped between 0 and max. */
  readonly value = input<number>(0);
  /** Maximum progress value. */
  readonly max = input<number>(100);
  /** Header label; also used as a fallback aria-label. */
  readonly label = input<string | undefined>(undefined);
  /** Displays the rounded percentage. */
  readonly showValue = input<boolean>(false);
  /** Visual variant of the component. */
  readonly variant = input<DsProgressVariant>('primary');
  /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
  readonly size = input<DsSize | undefined>(undefined);
  /** Animates an indeterminate fill and omits aria-valuenow. */
  readonly indeterminate = input<boolean>(false);
  /** Accessible label for the progressbar. */
  readonly ariaLabel = input<string | undefined>(undefined);

  protected readonly percent = computed(() => {
    const max = this.max();
    if (max <= 0) {
      return 0;
    }
    const raw = (this.value() / max) * 100;
    return Math.min(100, Math.max(0, raw));
  });

  protected readonly displayValue = computed(() => Math.round(this.percent()));
}
