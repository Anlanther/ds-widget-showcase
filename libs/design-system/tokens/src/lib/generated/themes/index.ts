// AUTO-GENERATED from libs/design-system/tokens/themes and density.json.
// Run `npx nx run design-system-tokens:generate` after editing token sources.
import type { DsThemeDefinition } from '../../types';
import { GENERATED_DENSITY_SCALES } from './density';
import {
  GENERATED_INDIGO_SLATE_TOKENS,
  GENERATED_INDIGO_SLATE_DARK_TOKENS,
} from './theme-indigo-slate';
import {
  GENERATED_AMBER_SAND_TOKENS,
  GENERATED_AMBER_SAND_DARK_TOKENS,
} from './theme-amber-sand';
import {
  GENERATED_SAGE_MIST_TOKENS,
  GENERATED_SAGE_MIST_DARK_TOKENS,
} from './theme-sage-mist';

export { GENERATED_DENSITY_SCALES } from './density';
export * from './theme-indigo-slate';
export * from './theme-amber-sand';
export * from './theme-sage-mist';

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
    id: 'amber-sand',
    label: "Amber Sand",
    description: "Warm amber primary with soft sand neutrals.",
    tokens: GENERATED_AMBER_SAND_TOKENS,
    darkTokens: GENERATED_AMBER_SAND_DARK_TOKENS,
    densityScales: GENERATED_DENSITY_SCALES,
  },
  {
    id: 'sage-mist',
    label: "Sage Mist",
    description: "Calm sage-teal primary with cool mist neutrals.",
    tokens: GENERATED_SAGE_MIST_TOKENS,
    darkTokens: GENERATED_SAGE_MIST_DARK_TOKENS,
    densityScales: GENERATED_DENSITY_SCALES,
  },
] as const satisfies readonly DsThemeDefinition[];

export type GeneratedDsThemeId =
  (typeof GENERATED_THEME_DEFINITIONS)[number]['id'];
