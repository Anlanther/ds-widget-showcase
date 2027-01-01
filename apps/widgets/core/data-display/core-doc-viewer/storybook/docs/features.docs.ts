export const FEATURES: readonly string[] = [
    "Dialog-first viewer that reads a PDF or website source from host dialog context.",
    "Parses and validates http and https URLs, resolves a fallback title, and infers PDF or website kind.",
    "Renders a kind badge, title, URL, Reload, and Open in new tab toolbar.",
    "Renders PDF sources in an unsandboxed iframe and websites in a sandboxed iframe with no-referrer policy.",
    "Shows explicit empty and invalid source states when dialog context is absent or unsafe.",
    "Shows a fallback hint because sites can refuse framing through X-Frame-Options or CSP.",
];

export const FEATURES_SECTION = [
    "## Features",
    "",
    ...FEATURES.map((feature) => `- ${feature}`),
].join("\n");
