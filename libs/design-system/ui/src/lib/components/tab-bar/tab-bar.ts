import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DsSize } from '@design-system/tokens';

export type DsTabBarPosition = 'static' | 'sticky';

@Component({
  selector: 'ds-tab-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tab-bar.html',
  styleUrl: './tab-bar.scss',
  host: {
    '[attr.data-ds-density]': 'size() ?? null',
    '[attr.data-position]': 'position() === "static" ? null : position()',
    '[attr.data-elevated]': 'elevated() ? "true" : null',
  },
})
export class DsTabBar {
  readonly size = input<DsSize | undefined>(undefined);
  readonly position = input<DsTabBarPosition>('static');
  readonly elevated = input<boolean>(false);
  readonly ariaLabel = input<string | undefined>(undefined);
}
