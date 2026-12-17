import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { DsSize } from '@design-system/tokens';
import { DsIcon } from '../icon/icon';

export type DsBadgeVariant =
  | 'neutral'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'outline';

@Component({
  selector: 'ds-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsIcon],
  templateUrl: './badge.html',
  styleUrl: './badge.scss',
  host: {
    '[attr.data-ds-density]': 'size() ?? null',
  },
})
export class DsBadge {
  readonly variant = input<DsBadgeVariant>('neutral');
  readonly size = input<DsSize | undefined>(undefined);
  readonly icon = input<string | undefined>(undefined);
  readonly dot = input<boolean>(false);
  readonly pill = input<boolean>(true);
  readonly label = input<string | undefined>(undefined);
  readonly removable = input<boolean>(false);
  readonly removeLabel = input<string>('Remove');

  readonly removed = output<MouseEvent>();

  protected onRemove(event: MouseEvent): void {
    event.stopPropagation();
    this.removed.emit(event);
  }
}
