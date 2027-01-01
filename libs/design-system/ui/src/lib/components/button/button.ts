import {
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

/** Standard command button with variants, icons, loading and pressed states. */
@Component({
  selector: 'ds-button',
  imports: [DsIcon, DsSpinner],
  templateUrl: './button.html',
  styleUrl: './button.scss',
  host: {
    '[attr.data-ds-density]': 'size() ?? null',
    '[attr.data-full-width]': 'fullWidth() ? "true" : null',
  },
})
export class DsButton {
  /** Visual variant of the component. */
  readonly variant = input<DsButtonVariant>('primary');
  /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
  readonly size = input<DsSize | undefined>(undefined);
  /** Native button or input type. */
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  /** Disables interaction with the component. */
  readonly disabled = input<boolean>(false);
  /** Shows a loading state and disables interaction where applicable. */
  readonly loading = input<boolean>(false);
  /** Icon name shown before the label. */
  readonly iconStart = input<string | undefined>(undefined);
  /** Icon name shown after the label. */
  readonly iconEnd = input<string | undefined>(undefined);
  /** Stretches the component to fill its container width. */
  readonly fullWidth = input<boolean>(false);
  /** Accessible label fallback used when no visible label is provided. */
  readonly ariaLabel = input<string | undefined>(undefined);
  /** Pressed or toggle state applied with aria-pressed. */
  readonly pressed = input<boolean | undefined>(undefined);
  /** Accessible label or status text shown while loading. */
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
