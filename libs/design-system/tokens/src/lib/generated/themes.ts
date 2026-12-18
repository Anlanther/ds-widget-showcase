// AUTO-GENERATED from libs/design-system/tokens/themes and density.json.
// Run `npx nx run design-system-tokens:generate` after editing token sources.
import type {
  DsDensityScales,
  DsThemeDefinition,
  DsThemeTokens,
} from '../types';

export const GENERATED_DEFAULT_THEME_ID = 'indigo-slate' as const;

export const GENERATED_DENSITY_SCALES: DsDensityScales = {
  "sm": {
    "sizeBase": "16px",
    "controlHeight": "16px",
    "controlPaddingX": "6px",
    "controlPaddingY": "1px",
    "fontSizeXs": "10px",
    "fontSizeSm": "11px",
    "fontSizeMd": "12px",
    "fontSizeLg": "13px",
    "fontSizeXl": "15px",
    "fontSize2xl": "18px",
    "space1": "2px",
    "space2": "4px",
    "space3": "6px",
    "space4": "8px",
    "space5": "12px",
    "space6": "16px",
    "space7": "20px",
    "space8": "24px",
    "iconSizeXs": "10px",
    "iconSizeSm": "12px",
    "iconSizeMd": "14px",
    "iconSizeLg": "16px",
    "iconSizeXl": "20px",
    "cardPadding": "8px",
    "tabBarHeight": "40px"
  },
  "md": {
    "sizeBase": "24px",
    "controlHeight": "24px",
    "controlPaddingX": "10px",
    "controlPaddingY": "3px",
    "fontSizeXs": "11px",
    "fontSizeSm": "12px",
    "fontSizeMd": "14px",
    "fontSizeLg": "16px",
    "fontSizeXl": "19px",
    "fontSize2xl": "24px",
    "space1": "4px",
    "space2": "6px",
    "space3": "8px",
    "space4": "12px",
    "space5": "16px",
    "space6": "20px",
    "space7": "24px",
    "space8": "32px",
    "iconSizeXs": "12px",
    "iconSizeSm": "14px",
    "iconSizeMd": "18px",
    "iconSizeLg": "20px",
    "iconSizeXl": "24px",
    "cardPadding": "16px",
    "tabBarHeight": "56px"
  },
  "lg": {
    "sizeBase": "32px",
    "controlHeight": "32px",
    "controlPaddingX": "14px",
    "controlPaddingY": "5px",
    "fontSizeXs": "13px",
    "fontSizeSm": "14px",
    "fontSizeMd": "16px",
    "fontSizeLg": "18px",
    "fontSizeXl": "22px",
    "fontSize2xl": "28px",
    "space1": "6px",
    "space2": "8px",
    "space3": "12px",
    "space4": "16px",
    "space5": "20px",
    "space6": "24px",
    "space7": "32px",
    "space8": "40px",
    "iconSizeXs": "14px",
    "iconSizeSm": "16px",
    "iconSizeMd": "20px",
    "iconSizeLg": "24px",
    "iconSizeXl": "28px",
    "cardPadding": "24px",
    "tabBarHeight": "72px"
  }
};

export const GENERATED_INDIGO_SLATE_TOKENS: DsThemeTokens = {
  "colors": {
    "primary": "#4f46e5",
    "primaryHover": "#4338ca",
    "primaryActive": "#3730a3",
    "primarySubtle": "#eef2ff",
    "primaryBorder": "#c7d2fe",
    "onPrimary": "#ffffff",
    "accent": "#0f766e",
    "accentSubtle": "#ccfbf1",
    "surface": "#ffffff",
    "surfaceRaised": "#ffffff",
    "surfaceSunken": "#f1f3f8",
    "surfaceMuted": "#f8f9fc",
    "background": "#f5f6fa",
    "border": "#e2e6ee",
    "borderStrong": "#c8cfdb",
    "text": "#151923",
    "textMuted": "#47505f",
    "textSubtle": "#5f6b7a",
    "textInverse": "#ffffff",
    "success": "#157f4a",
    "successSubtle": "#ecfdf3",
    "successBorder": "#bbf7d0",
    "warning": "#9a4a05",
    "warningSubtle": "#fffbeb",
    "warningBorder": "#fde68a",
    "danger": "#c62828",
    "dangerHover": "#a51d1d",
    "dangerSubtle": "#fef2f2",
    "dangerBorder": "#fecaca",
    "info": "#0b6396",
    "infoSubtle": "#eff6ff",
    "infoBorder": "#bfdbfe",
    "focusRing": "#6366f1",
    "overlay": "rgba(15, 23, 42, 0.45)"
  },
  "typography": {
    "fontFamily": "'Inter', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
    "fontFamilyMono": "'JetBrains Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace",
    "fontWeightRegular": 400,
    "fontWeightMedium": 500,
    "fontWeightSemibold": 600,
    "fontWeightBold": 700,
    "lineHeightTight": 1.25,
    "lineHeightNormal": 1.5,
    "letterSpacingTight": "-0.01em"
  },
  "radius": {
    "none": "0px",
    "xs": "4px",
    "sm": "6px",
    "md": "8px",
    "lg": "12px",
    "xl": "16px",
    "full": "9999px"
  },
  "shadow": {
    "xs": "0 1px 2px rgba(15, 23, 42, 0.05)",
    "sm": "0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)",
    "md": "0 8px 24px -8px rgba(15, 23, 42, 0.16), 0 2px 6px rgba(15, 23, 42, 0.06)",
    "lg": "0 20px 40px -12px rgba(15, 23, 42, 0.22)",
    "focus": "0 0 0 3px rgba(99, 102, 241, 0.28)"
  },
  "motion": {
    "durationFast": "120ms",
    "durationNormal": "200ms",
    "easingStandard": "cubic-bezier(0.2, 0, 0, 1)"
  },
  "zIndex": {
    "dropdown": 1000,
    "overlay": 1100,
    "modal": 1200,
    "toast": 1300
  }
};

export const GENERATED_AMBER_SAND_TOKENS: DsThemeTokens = {
  "colors": {
    "primary": "#b45309",
    "primaryHover": "#92400e",
    "primaryActive": "#78350f",
    "primarySubtle": "#fff7ed",
    "primaryBorder": "#fed7aa",
    "onPrimary": "#ffffff",
    "accent": "#0f766e",
    "accentSubtle": "#ccfbf1",
    "surface": "#fffdf9",
    "surfaceRaised": "#ffffff",
    "surfaceSunken": "#f6efe5",
    "surfaceMuted": "#fbf6ee",
    "background": "#f7f1e8",
    "border": "#e9dece",
    "borderStrong": "#d6c6b0",
    "text": "#2a1d10",
    "textMuted": "#5c4a38",
    "textSubtle": "#6f5c48",
    "textInverse": "#ffffff",
    "success": "#166534",
    "successSubtle": "#f0fdf4",
    "successBorder": "#bbf7d0",
    "warning": "#92400e",
    "warningSubtle": "#fffbeb",
    "warningBorder": "#fde68a",
    "danger": "#b91c1c",
    "dangerHover": "#991b1b",
    "dangerSubtle": "#fef2f2",
    "dangerBorder": "#fecaca",
    "info": "#0e6091",
    "infoSubtle": "#eff6ff",
    "infoBorder": "#bfdbfe",
    "focusRing": "#b45309",
    "overlay": "rgba(41, 28, 12, 0.45)"
  },
  "typography": {
    "fontFamily": "'Plus Jakarta Sans', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
    "fontFamilyMono": "'IBM Plex Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace",
    "fontWeightRegular": 400,
    "fontWeightMedium": 500,
    "fontWeightSemibold": 600,
    "fontWeightBold": 700,
    "lineHeightTight": 1.22,
    "lineHeightNormal": 1.55,
    "letterSpacingTight": "-0.005em"
  },
  "radius": {
    "none": "0px",
    "xs": "5px",
    "sm": "7px",
    "md": "10px",
    "lg": "14px",
    "xl": "18px",
    "full": "9999px"
  },
  "shadow": {
    "xs": "0 1px 2px rgba(41, 28, 12, 0.06)",
    "sm": "0 1px 3px rgba(41, 28, 12, 0.09), 0 1px 2px rgba(41, 28, 12, 0.05)",
    "md": "0 8px 24px -8px rgba(41, 28, 12, 0.18), 0 2px 6px rgba(41, 28, 12, 0.07)",
    "lg": "0 20px 40px -12px rgba(41, 28, 12, 0.24)",
    "focus": "0 0 0 3px rgba(180, 83, 9, 0.3)"
  },
  "motion": {
    "durationFast": "130ms",
    "durationNormal": "210ms",
    "easingStandard": "cubic-bezier(0.25, 0.1, 0.25, 1)"
  },
  "zIndex": {
    "dropdown": 1000,
    "overlay": 1100,
    "modal": 1200,
    "toast": 1300
  }
};

export const GENERATED_SAGE_MIST_TOKENS: DsThemeTokens = {
  "colors": {
    "primary": "#0f766e",
    "primaryHover": "#115e59",
    "primaryActive": "#134e4a",
    "primarySubtle": "#f0fdfa",
    "primaryBorder": "#99f6e4",
    "onPrimary": "#ffffff",
    "accent": "#6d28d9",
    "accentSubtle": "#faf5ff",
    "surface": "#fbfdfd",
    "surfaceRaised": "#ffffff",
    "surfaceSunken": "#eaf1f0",
    "surfaceMuted": "#f4f8f7",
    "background": "#f1f6f5",
    "border": "#d8e3e1",
    "borderStrong": "#bccfcb",
    "text": "#10201e",
    "textMuted": "#3f5552",
    "textSubtle": "#546b67",
    "textInverse": "#ffffff",
    "success": "#15803d",
    "successSubtle": "#ecfdf3",
    "successBorder": "#bbf7d0",
    "warning": "#9a4a05",
    "warningSubtle": "#fffbeb",
    "warningBorder": "#fde68a",
    "danger": "#c62828",
    "dangerHover": "#a51d1d",
    "dangerSubtle": "#fef2f2",
    "dangerBorder": "#fecaca",
    "info": "#0b6396",
    "infoSubtle": "#eff6ff",
    "infoBorder": "#bfdbfe",
    "focusRing": "#0f766e",
    "overlay": "rgba(10, 32, 30, 0.45)"
  },
  "typography": {
    "fontFamily": "'Source Sans 3', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
    "fontFamilyMono": "'IBM Plex Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace",
    "fontWeightRegular": 400,
    "fontWeightMedium": 500,
    "fontWeightSemibold": 600,
    "fontWeightBold": 700,
    "lineHeightTight": 1.28,
    "lineHeightNormal": 1.5,
    "letterSpacingTight": "-0.015em"
  },
  "radius": {
    "none": "0px",
    "xs": "3px",
    "sm": "5px",
    "md": "7px",
    "lg": "10px",
    "xl": "14px",
    "full": "9999px"
  },
  "shadow": {
    "xs": "0 1px 2px rgba(10, 32, 30, 0.05)",
    "sm": "0 1px 3px rgba(10, 32, 30, 0.08), 0 1px 2px rgba(10, 32, 30, 0.04)",
    "md": "0 8px 24px -8px rgba(10, 32, 30, 0.16), 0 2px 6px rgba(10, 32, 30, 0.06)",
    "lg": "0 20px 40px -12px rgba(10, 32, 30, 0.22)",
    "focus": "0 0 0 3px rgba(15, 118, 110, 0.28)"
  },
  "motion": {
    "durationFast": "110ms",
    "durationNormal": "190ms",
    "easingStandard": "cubic-bezier(0.2, 0, 0, 1)"
  },
  "zIndex": {
    "dropdown": 1000,
    "overlay": 1100,
    "modal": 1200,
    "toast": 1300
  }
};

export const GENERATED_DEFAULT_THEME_TOKENS: DsThemeTokens =
  GENERATED_INDIGO_SLATE_TOKENS;

export const GENERATED_THEME_DEFINITIONS = [
  {
    id: 'indigo-slate',
    label: "Indigo Slate",
    description: "Cool indigo primary with crisp slate neutrals.",
    tokens: GENERATED_INDIGO_SLATE_TOKENS,
    densityScales: GENERATED_DENSITY_SCALES,
  },
  {
    id: 'amber-sand',
    label: "Amber Sand",
    description: "Warm amber primary with soft sand neutrals.",
    tokens: GENERATED_AMBER_SAND_TOKENS,
    densityScales: GENERATED_DENSITY_SCALES,
  },
  {
    id: 'sage-mist',
    label: "Sage Mist",
    description: "Calm sage-teal primary with cool mist neutrals.",
    tokens: GENERATED_SAGE_MIST_TOKENS,
    densityScales: GENERATED_DENSITY_SCALES,
  },
] as const satisfies readonly DsThemeDefinition[];

export type GeneratedDsThemeId =
  (typeof GENERATED_THEME_DEFINITIONS)[number]['id'];
