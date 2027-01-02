import type { DsIconRegistry } from "../icon-types";

export const NAVIGATION_ICONS = {
    "chevron-down": { paths: ["m6 9 6 6 6-6"] },
    "chevron-up": { paths: ["m18 15-6-6-6 6"] },
    "chevron-right": { paths: ["m9 18 6-6-6-6"] },
    "chevron-left": { paths: ["m15 18-6-6 6-6"] },
    "chevrons-left": { paths: ["m11 17-5-5 5-5", "m18 17-5-5 5-5"] },
    "chevrons-right": { paths: ["m6 17 5-5-5-5", "m13 17 5-5-5-5"] },
    "arrow-down": {
        paths: ["M12 5v14", "m19 12-7 7-7-7"],
    },
    menu: { paths: ["M4 12h16", "M4 6h16", "M4 18h16"] },
    home: {
        paths: [
            "M3 10.5 12 3l9 7.5",
            "M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5",
        ],
    },
    "more-horizontal": { paths: ["M5 12h.01", "M12 12h.01", "M19 12h.01"] },
    globe: {
        paths: [
            "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
            "M2 12h20",
            "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z",
        ],
    },
    grid: {
        paths: [
            "M3 3h7v7H3z",
            "M14 3h7v7h-7z",
            "M14 14h7v7h-7z",
            "M3 14h7v7H3z",
        ],
    },
    rows: {
        paths: ["M4 5h16v5H4z", "M4 14h16v5H4z"],
    },
    columns: {
        paths: ["M5 4h5v16H5z", "M14 4h5v16h-5z"],
    },
    layers: {
        paths: ["m12 2 9 5-9 5-9-5 9-5Z", "m3 12 9 5 9-5", "m3 17 9 5 9-5"],
    },
    square: {
        paths: [
            "M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
        ],
    },
    folder: {
        paths: [
            "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
        ],
    },
} as const satisfies DsIconRegistry;
