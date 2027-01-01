import {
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

/** Identity marker showing initials or an icon with an optional status indicator. */
@Component({
  selector: 'ds-avatar',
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
  /** Person or entity name used for initials and the default accessible label. */
  readonly name = input.required<string>();
  /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
  readonly size = input<DsSize | undefined>(undefined);
  /** Semantic tone or color treatment. */
  readonly tone = input<DsAvatarTone>('primary');
  /** Icon registry key. */
  readonly icon = input<string | undefined>(undefined);
  /** Optional presence status included in the accessible label. */
  readonly status = input<DsAvatarStatus | undefined>(undefined);
  /** Overrides the generated accessible label. */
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
