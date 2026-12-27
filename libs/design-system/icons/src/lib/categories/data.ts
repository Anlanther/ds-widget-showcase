import type { DsIconRegistry } from "../icon-types";

export const DATA_ICONS = {
    chart: {
        paths: ["M3 3v18h18", "M8 17v-5", "M13 17V8", "M18 17v-8"],
    },
    database: {
        paths: [
            "M12 8c4.97 0 9-1.34 9-3s-4.03-3-9-3-9 1.34-9 3 4.03 3 9 3Z",
            "M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5",
            "M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3",
        ],
    },
    "trend-up": { paths: ["m22 7-8.5 8.5-5-5L2 17", "M16 7h6v6"] },
    "trend-down": { paths: ["m22 17-8.5-8.5-5 5L2 7", "M16 17h6v-6"] },
    calendar: {
        paths: [
            "M8 2v4",
            "M16 2v4",
            "M3 10h18",
            "M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
        ],
    },
    clock: {
        paths: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z", "M12 6v6l4 2"],
    },
    file: {
        paths: [
            "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",
            "M14 2v4a2 2 0 0 0 2 2h4",
        ],
    },
    inbox: {
        paths: [
            "M22 12h-6l-2 3h-4l-2-3H2",
            "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z",
        ],
    },
    tag: {
        paths: [
            "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42Z",
            "M7.5 7.5h.01",
        ],
    },
} as const satisfies DsIconRegistry;
