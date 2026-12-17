import {
  GENERATED_DENSITY_SCALES,
  GENERATED_THEME_TOKENS,
} from './generated/defaults';
import { DsDensity, DsDensityScales, DsThemeTokens } from './types';

function deepFreeze<T>(value: T): T {
  if (
    value !== null &&
    typeof value === 'object' &&
    !Object.isFrozen(value)
  ) {
    Object.freeze(value);
    for (const nested of Object.values(value as Record<string, unknown>)) {
      deepFreeze(nested);
    }
  }
  return value;
}

export const DS_DEFAULT_THEME_TOKENS: DsThemeTokens = deepFreeze(
  GENERATED_THEME_TOKENS,
);

export const DS_DEFAULT_DENSITY_SCALES: DsDensityScales = deepFreeze(
  GENERATED_DENSITY_SCALES,
);

export const DS_DENSITY_SIZE_LABELS: Record<DsDensity, string> = {
  sm: '16px',
  md: '24px',
  lg: '32px',
};
