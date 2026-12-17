import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { DsSize } from '@design-system/tokens';
import { DsIcon } from '../icon/icon';
import { DsSpinner } from '../spinner/spinner';

export type DsButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger';

@Component({
  selector: 'ds-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsIcon, DsSpinner],
  templateUrl: './button.html',
  styleUrl: './button.scss',
  host: {
    '[attr.data-ds-density]': 'size() ?? null',
    '[attr.data-full-width]': 'fullWidth() ? "true" : null',
  },
})
export class DsButton {
  readonly variant = input<DsButtonVariant>('primary');
  readonly size = input<DsSize | undefined>(undefined);
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly iconStart = input<string | undefined>(undefined);
  readonly iconEnd = input<string | undefined>(undefined);
  readonly fullWidth = input<boolean>(false);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly pressed = input<boolean | undefined>(undefined);
  readonly loadingLabel = input<string>('Loading');

  readonly clicked = output<MouseEvent>();
  readonly focused = output<FocusEvent>();
  readonly blurred = output<FocusEvent>();

  protected readonly isDisabled = computed(
    () => this.disabled() || this.loading(),
  );

  protected onClick(event: MouseEvent): void {
    if (this.isDisabled()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    this.clicked.emit(event);
  }
}
