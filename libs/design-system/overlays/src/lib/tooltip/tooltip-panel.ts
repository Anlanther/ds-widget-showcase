import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ds-tooltip-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tooltip-panel.html',
  styleUrl: './tooltip-panel.scss',
  host: {
    '[attr.data-position]': 'position()',
  },
})
export class DsTooltipPanel {
  readonly text = input.required<string>();
  readonly id = input.required<string>();
  readonly position = input<string>('top');
}
