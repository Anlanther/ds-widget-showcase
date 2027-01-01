import { Component, input } from '@angular/core';
import { DsSize } from '@design-system/tokens';

export type DsTabBarPosition = 'static' | 'sticky';

/** Application header bar with start and end projection areas. */
@Component({
  selector: 'ds-tab-bar',
  templateUrl: './tab-bar.html',
  styleUrl: './tab-bar.scss',
  host: {
    '[attr.data-ds-density]': 'size() ?? null',
    '[attr.data-position]': 'position() === "static" ? null : position()',
    '[attr.data-elevated]': 'elevated() ? "true" : null',
  },
})
export class DsTabBar {
  /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
  readonly size = input<DsSize | undefined>(undefined);
  /** Header bar position. */
  readonly position = input<DsTabBarPosition>('static');
  /** Adds an elevation shadow. */
  readonly elevated = input<boolean>(false);
  /** Accessible label for the header landmark. */
  readonly ariaLabel = input<string | undefined>(undefined);
}
