import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type DsDividerOrientation = 'horizontal' | 'vertical';
export type DsDividerInset = 'none' | 'sm' | 'md';

@Component({
  selector: 'ds-divider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './divider.html',
  styleUrl: './divider.scss',
  host: {
    role: 'separator',
    '[attr.aria-orientation]': 'orientation()',
    '[attr.data-orientation]': 'orientation()',
    '[attr.data-inset]': 'inset() === "none" ? null : inset()',
  },
})
export class DsDivider {
  readonly orientation = input<DsDividerOrientation>('horizontal');
  readonly inset = input<DsDividerInset>('none');
  readonly label = input<string | undefined>(undefined);
}
