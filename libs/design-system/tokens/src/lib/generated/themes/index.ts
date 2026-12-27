// AUTO-GENERATED from libs/design-system/tokens/themes and density.json.
// Run `npx nx run design-system-tokens:generate` after editing token sources.
import type { DsThemeDefinition } from '../../types';
import { GENERATED_DENSITY_SCALES } from './density';
import {
  GENERATED_INDIGO_SLATE_TOKENS,
  GENERATED_INDIGO_SLATE_DARK_TOKENS,
} from './theme-indigo-slate';
import {
  GENERATED_EMBER_CLAY_TOKENS,
  GENERATED_EMBER_CLAY_DARK_TOKENS,
} from './theme-ember-clay';
import {
  GENERATED_TEAL_PINE_TOKENS,
  GENERATED_TEAL_PINE_DARK_TOKENS,
} from './theme-teal-pine';

export { GENERATED_DENSITY_SCALES } from './density';
export * from './theme-indigo-slate';
export * from './theme-ember-clay';
export * from './theme-teal-pine';

export const GENERATED_DEFAULT_THEME_ID = 'indigo-slate' as const;

export const GENERATED_DEFAULT_THEME_TOKENS =
  GENERATED_INDIGO_SLATE_TOKENS;

export const GENERATED_DEFAULT_THEME_DARK_TOKENS =
  GENERATED_INDIGO_SLATE_DARK_TOKENS;

export const GENERATED_THEME_DEFINITIONS = [
  {
    id: 'indigo-slate',
    label: "Indigo Slate",
    description: "Cool indigo primary with crisp slate neutrals.",
    tokens: GENERATED_INDIGO_SLATE_TOKENS,
    darkTokens: GENERATED_INDIGO_SLATE_DARK_TOKENS,
    densityScales: GENERATED_DENSITY_SCALES,
  },
  {
    id: 'ember-clay',
    label: "Ember Clay",
    description: "Rich ember primary with warm clay neutrals.",
    tokens: GENERATED_EMBER_CLAY_TOKENS,
    darkTokens: GENERATED_EMBER_CLAY_DARK_TOKENS,
    densityScales: GENERATED_DENSITY_SCALES,
  },
  {
    id: 'teal-pine',
    label: "Teal Pine",
    description: "Deep teal primary with cool pine neutrals.",
    tokens: GENERATED_TEAL_PINE_TOKENS,
    darkTokens: GENERATED_TEAL_PINE_DARK_TOKENS,
    densityScales: GENERATED_DENSITY_SCALES,
  },
] as const satisfies readonly DsThemeDefinition[];

export type GeneratedDsThemeId =
  (typeof GENERATED_THEME_DEFINITIONS)[number]['id'];
