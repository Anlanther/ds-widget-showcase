import { Component, input } from '@angular/core';
import { DsSize } from '@design-system/tokens';

/** Presentational switch track and thumb used by switch-like controls. */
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
  /** Checked or on state; supports two-way binding and Angular forms. */
  readonly checked = input<boolean>(false);
  /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
  readonly size = input<DsSize | undefined>(undefined);
}
