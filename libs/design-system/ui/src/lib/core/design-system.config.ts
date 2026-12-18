import { DsIconRegistry } from "@design-system/icons";
import {
    DsDeepPartial,
    DsDensity,
    DsDensityTokens,
    DsThemeId,
    DsThemeTokens,
} from "@design-system/tokens";

export interface DsDesignSystemConfig {
    theme?: DsThemeId;
    tokens?: DsDeepPartial<DsThemeTokens>;
    density?: DsDensity;
    densityScales?: Partial<Record<DsDensity, Partial<DsDensityTokens>>>;
    icons?: DsIconRegistry;
}
