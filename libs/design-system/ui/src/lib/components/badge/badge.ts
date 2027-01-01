import {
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

/** Compact status, count, or metadata label with optional icon, dot, and removal. */
@Component({
  selector: 'ds-badge',
  imports: [DsIcon],
  templateUrl: './badge.html',
  styleUrl: './badge.scss',
  host: {
    '[attr.data-ds-density]': 'size() ?? null',
  },
})
export class DsBadge {
  /** Tone variant of the badge. */
  readonly variant = input<DsBadgeVariant>('neutral');
  /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
  readonly size = input<DsSize | undefined>(undefined);
  /** Icon registry key. */
  readonly icon = input<string | undefined>(undefined);
  /** Shows a leading status dot. */
  readonly dot = input<boolean>(false);
  /** Uses the pill radius when true and the small radius when false. */
  readonly pill = input<boolean>(true);
  /** Optional text label alternative to content projection. */
  readonly label = input<string | undefined>(undefined);
  /** Shows a remove control. */
  readonly removable = input<boolean>(false);
  /** Accessible label for the remove button; default Remove. */
  readonly removeLabel = input<string>('Remove');

  readonly removed = output<MouseEvent>();

  protected onRemove(event: MouseEvent): void {
    event.stopPropagation();
    this.removed.emit(event);
  }
}
