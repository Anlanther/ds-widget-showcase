import { Component, input } from '@angular/core';

export type DsDividerOrientation = 'horizontal' | 'vertical';
export type DsDividerInset = 'none' | 'sm' | 'md';

/** Visual separator rule with optional horizontal label. */
@Component({
  selector: 'ds-divider',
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
  /** Divider orientation. */
  readonly orientation = input<DsDividerOrientation>('horizontal');
  /** Inset spacing treatment; non-none values are exposed as data-inset. */
  readonly inset = input<DsDividerInset>('none');
  /** Optional label rendered between rule segments for horizontal dividers. */
  readonly label = input<string | undefined>(undefined);
}
