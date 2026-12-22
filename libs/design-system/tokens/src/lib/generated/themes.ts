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
    "tabBarHeight": "40px",
    "touchTargetMin": "44px",
    "formFontSizeMin": "16px"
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
    "tabBarHeight": "56px",
    "touchTargetMin": "44px",
    "formFontSizeMin": "16px"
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
    "tabBarHeight": "72px",
    "touchTargetMin": "44px",
    "formFontSizeMin": "16px"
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
    "letterSpacingTight": "-0.01em",
    "letterSpacingWide": "0.08em"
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

export const GENERATED_INDIGO_SLATE_DARK_TOKENS: DsThemeTokens = {
  "colors": {
    "primary": "#a5b4fc",
    "primaryHover": "#c7d2fe",
    "primaryActive": "#e0e7ff",
    "primarySubtle": "#1e1b4b",
    "primaryBorder": "#3730a3",
    "onPrimary": "#1e1b4b",
    "accent": "#5eead4",
    "accentSubtle": "#123c3a",
    "surface": "#121a2b",
    "surfaceRaised": "#182236",
    "surfaceSunken": "#0d1422",
    "surfaceMuted": "#0f1728",
    "background": "#0b1120",
    "border": "#283349",
    "borderStrong": "#3a4761",
    "text": "#eef2ff",
    "textMuted": "#a9b4c8",
    "textSubtle": "#8794ab",
    "textInverse": "#0b1120",
    "success": "#6ee7b7",
    "successSubtle": "#0b2f22",
    "successBorder": "#166534",
    "warning": "#fbbf24",
    "warningSubtle": "#3a2a0a",
    "warningBorder": "#a16207",
    "danger": "#f87171",
    "dangerHover": "#fca5a5",
    "dangerSubtle": "#3b1215",
    "dangerBorder": "#991b1b",
    "info": "#7dd3fc",
    "infoSubtle": "#0c2a3f",
    "infoBorder": "#0369a1",
    "focusRing": "#818cf8",
    "overlay": "rgba(2, 6, 23, 0.7)"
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
    "letterSpacingTight": "-0.01em",
    "letterSpacingWide": "0.08em"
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
    "xs": "0 1px 2px rgba(0, 0, 0, 0.4)",
    "sm": "0 1px 3px rgba(0, 0, 0, 0.5), 0 1px 2px rgba(0, 0, 0, 0.3)",
    "md": "0 8px 24px -8px rgba(0, 0, 0, 0.65), 0 2px 6px rgba(0, 0, 0, 0.4)",
    "lg": "0 20px 40px -12px rgba(0, 0, 0, 0.75)",
    "focus": "0 0 0 3px rgba(129, 140, 248, 0.4)"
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
    "letterSpacingTight": "-0.005em",
    "letterSpacingWide": "0.08em"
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

export const GENERATED_AMBER_SAND_DARK_TOKENS: DsThemeTokens = {
  "colors": {
    "primary": "#f59e0b",
    "primaryHover": "#fbbf24",
    "primaryActive": "#fcd34d",
    "primarySubtle": "#3b280d",
    "primaryBorder": "#b45309",
    "onPrimary": "#2a1d10",
    "accent": "#5eead4",
    "accentSubtle": "#123c3a",
    "surface": "#211a11",
    "surfaceRaised": "#2a2218",
    "surfaceSunken": "#120e08",
    "surfaceMuted": "#1b150d",
    "background": "#17120b",
    "border": "#3b3022",
    "borderStrong": "#544533",
    "text": "#faeeda",
    "textMuted": "#d2bfa3",
    "textSubtle": "#ab977a",
    "textInverse": "#1b130a",
    "success": "#86efac",
    "successSubtle": "#0e2d1d",
    "successBorder": "#166534",
    "warning": "#fbbf24",
    "warningSubtle": "#3a2a0a",
    "warningBorder": "#a16207",
    "danger": "#f87171",
    "dangerHover": "#fca5a5",
    "dangerSubtle": "#3b1314",
    "dangerBorder": "#991b1b",
    "info": "#7dd3fc",
    "infoSubtle": "#0c2a3f",
    "infoBorder": "#0369a1",
    "focusRing": "#f59e0b",
    "overlay": "rgba(20, 12, 4, 0.7)"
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
    "letterSpacingTight": "-0.005em",
    "letterSpacingWide": "0.08em"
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
    "xs": "0 1px 2px rgba(16, 10, 4, 0.42)",
    "sm": "0 1px 3px rgba(16, 10, 4, 0.54), 0 1px 2px rgba(16, 10, 4, 0.32)",
    "md": "0 8px 24px -8px rgba(16, 10, 4, 0.68), 0 2px 6px rgba(16, 10, 4, 0.42)",
    "lg": "0 20px 40px -12px rgba(16, 10, 4, 0.78)",
    "focus": "0 0 0 3px rgba(245, 158, 11, 0.4)"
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
    "letterSpacingTight": "-0.015em",
    "letterSpacingWide": "0.08em"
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

export const GENERATED_SAGE_MIST_DARK_TOKENS: DsThemeTokens = {
  "colors": {
    "primary": "#5eead4",
    "primaryHover": "#99f6e4",
    "primaryActive": "#ccfbf1",
    "primarySubtle": "#0f3a37",
    "primaryBorder": "#115e59",
    "onPrimary": "#053b37",
    "accent": "#c4b5fd",
    "accentSubtle": "#2a1f4d",
    "surface": "#101c1a",
    "surfaceRaised": "#152523",
    "surfaceSunken": "#0b1514",
    "surfaceMuted": "#0d1917",
    "background": "#0a1413",
    "border": "#233a37",
    "borderStrong": "#34534e",
    "text": "#e6f4f1",
    "textMuted": "#a9c3be",
    "textSubtle": "#84a19b",
    "textInverse": "#081412",
    "success": "#86efac",
    "successSubtle": "#0d2e1e",
    "successBorder": "#166534",
    "warning": "#fbbf24",
    "warningSubtle": "#3a2a0a",
    "warningBorder": "#a16207",
    "danger": "#f87171",
    "dangerHover": "#fca5a5",
    "dangerSubtle": "#3a1416",
    "dangerBorder": "#991b1b",
    "info": "#7dd3fc",
    "infoSubtle": "#0c2838",
    "infoBorder": "#075985",
    "focusRing": "#5eead4",
    "overlay": "rgba(4, 15, 14, 0.7)"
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
    "letterSpacingTight": "-0.015em",
    "letterSpacingWide": "0.08em"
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
    "xs": "0 1px 2px rgba(2, 12, 11, 0.42)",
    "sm": "0 1px 3px rgba(2, 12, 11, 0.54), 0 1px 2px rgba(2, 12, 11, 0.32)",
    "md": "0 8px 24px -8px rgba(2, 12, 11, 0.68), 0 2px 6px rgba(2, 12, 11, 0.42)",
    "lg": "0 20px 40px -12px rgba(2, 12, 11, 0.78)",
    "focus": "0 0 0 3px rgba(94, 234, 212, 0.38)"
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

export const GENERATED_DEFAULT_THEME_DARK_TOKENS: DsThemeTokens =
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
