import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { DsSize } from '@design-system/tokens';

export type DsProgressVariant = 'primary' | 'success' | 'warning' | 'danger';

@Component({
  selector: 'ds-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  readonly value = input<number>(0);
  readonly max = input<number>(100);
  readonly label = input<string | undefined>(undefined);
  readonly showValue = input<boolean>(false);
  readonly variant = input<DsProgressVariant>('primary');
  readonly size = input<DsSize | undefined>(undefined);
  readonly indeterminate = input<boolean>(false);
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
