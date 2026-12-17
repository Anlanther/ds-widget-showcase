import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { DsSize } from '@design-system/tokens';
import { DsIcon } from '../icon/icon';

export type DsAvatarTone =
  | 'primary'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral';

export type DsAvatarStatus = 'online' | 'away' | 'busy' | 'offline';

@Component({
  selector: 'ds-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsIcon],
  templateUrl: './avatar.html',
  styleUrl: './avatar.scss',
  host: {
    role: 'img',
    '[attr.aria-label]': 'ariaText()',
    '[attr.data-ds-density]': 'size() ?? null',
  },
})
export class DsAvatar {
  readonly name = input.required<string>();
  readonly size = input<DsSize | undefined>(undefined);
  readonly tone = input<DsAvatarTone>('primary');
  readonly icon = input<string | undefined>(undefined);
  readonly status = input<DsAvatarStatus | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined);

  protected readonly initials = computed(() => {
    const parts = this.name()
      .trim()
      .split(/\s+/)
      .filter((part) => part.length > 0);
    if (parts.length === 0) {
      return '?';
    }
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  });

  protected readonly ariaText = computed(() => {
    const custom = this.ariaLabel();
    if (custom) {
      return custom;
    }
    const status = this.status();
    return status ? `${this.name()}, ${status}` : this.name();
  });
}
