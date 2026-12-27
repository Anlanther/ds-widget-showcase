import { Component, input } from '@angular/core';
import { DsSize } from '@design-system/tokens';

@Component({
  selector: 'ds-switch-indicator',
  templateUrl: './switch-indicator.html',
  styleUrl: './switch-indicator.scss',
  host: {
    '[attr.data-ds-density]': 'size() ?? null',
    '[attr.data-checked]': "checked() ? 'true' : 'false'",
    'aria-hidden': 'true',
  },
})
export class DsSwitchIndicator {
  readonly checked = input<boolean>(false);
  readonly size = input<DsSize | undefined>(undefined);
}
