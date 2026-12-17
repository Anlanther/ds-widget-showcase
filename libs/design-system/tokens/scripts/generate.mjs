import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tokensPath = resolve(root, 'tokens.json');
const tokens = JSON.parse(readFileSync(tokensPath, 'utf8'));

const themeSections = [
  'colors',
  'typography',
  'radius',
  'shadow',
  'motion',
  'zIndex',
];
const densities = ['sm', 'md', 'lg'];

function fail(message) {
  console.error(`Token validation failed: ${message}`);
  process.exit(1);
}

for (const section of themeSections) {
  if (!tokens.theme || typeof tokens.theme[section] !== 'object') {
    fail(`theme.${section} is required`);
  }
}

for (const density of densities) {
  if (!tokens.densityScales || typeof tokens.densityScales[density] !== 'object') {
    fail(`densityScales.${density} is required`);
  }
}

const densityKeys = Object.keys(tokens.densityScales.md).sort().join(',');
for (const density of densities) {
  const keys = Object.keys(tokens.densityScales[density]).sort().join(',');
  if (keys !== densityKeys) {
    fail(`densityScales.${density} must define the same keys as densityScales.md`);
  }
}

for (const [key, value] of Object.entries(tokens.theme.colors)) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    fail(`theme.colors.${key} must be a non-empty string`);
  }
}

function toKebabCase(value) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([a-zA-Z])(\d)/g, '$1-$2')
    .toLowerCase();
}

function toCustomProperties(prefix, values) {
  return Object.entries(values).map(
    ([key, value]) => `--${prefix}-${toKebabCase(key)}: ${value};`,
  );
}

function formatBlock(selector, declarations) {
  return `${selector} {\n${declarations
    .map((declaration) => `  ${declaration}`)
    .join('\n')}\n}`;
}

function generateCss(theme, scales) {
  const rootDeclarations = [
    ...toCustomProperties('ds-color', theme.colors),
    ...toCustomProperties('ds', theme.typography),
    ...toCustomProperties('ds-radius', theme.radius),
    ...toCustomProperties('ds-shadow', theme.shadow),
    ...toCustomProperties('ds-motion', theme.motion),
    ...toCustomProperties('ds-z', theme.zIndex),
    ...toCustomProperties('ds', scales.md),
  ];

  const blocks = [formatBlock(':root', rootDeclarations)];
  for (const density of densities) {
    blocks.push(
      formatBlock(
        `[data-ds-density='${density}']`,
        toCustomProperties('ds', scales[density]),
      ),
    );
  }
  return `${blocks.join('\n\n')}\n`;
}

const defaultsSource = `// AUTO-GENERATED from libs/design-system/tokens/tokens.json.
// Run \`npx nx run design-system-tokens:generate\` after editing tokens.json.
import type { DsDensityScales, DsThemeTokens } from '../types';

export const GENERATED_THEME_TOKENS: DsThemeTokens = ${JSON.stringify(
  tokens.theme,
  null,
  2,
)};

export const GENERATED_DENSITY_SCALES: DsDensityScales = ${JSON.stringify(
  tokens.densityScales,
  null,
  2,
)};
`;

const cssSource = generateCss(tokens.theme, tokens.densityScales);
const generatedDir = resolve(root, 'src/lib/generated');
const defaultsPath = resolve(generatedDir, 'defaults.ts');
const cssPath = resolve(root, 'tokens.css');
const check = process.argv.includes('--check');

mkdirSync(generatedDir, { recursive: true });

if (check) {
  let failed = false;
  try {
    if (readFileSync(defaultsPath, 'utf8') !== defaultsSource) {
      console.error('defaults.ts is out of date. Run generate.mjs.');
      failed = true;
    }
    if (readFileSync(cssPath, 'utf8') !== cssSource) {
      console.error('tokens.css is out of date. Run generate.mjs.');
      failed = true;
    }
  } catch {
    console.error('Generated token artifacts are missing. Run generate.mjs.');
    failed = true;
  }
  process.exit(failed ? 1 : 0);
}

writeFileSync(defaultsPath, defaultsSource);
writeFileSync(cssPath, cssSource);
console.log(`Generated ${defaultsPath}`);
console.log(`Generated ${cssPath}`);
