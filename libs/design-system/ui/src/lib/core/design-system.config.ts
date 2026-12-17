import { DsIconRegistry } from '@design-system/icons';
import {
  DsDeepPartial,
  DsDensity,
  DsDensityTokens,
  DsThemeTokens,
} from '@design-system/tokens';

export interface DsDesignSystemConfig {
  tokens?: DsDeepPartial<DsThemeTokens>;
  density?: DsDensity;
  densityScales?: Partial<Record<DsDensity, Partial<DsDensityTokens>>>;
  icons?: DsIconRegistry;
}
