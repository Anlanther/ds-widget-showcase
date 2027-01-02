import type {
    ChartReportRecipient,
    ChartReportRecord,
} from "../chart-report.types";

const CHART_REPORT_RECIPIENTS: readonly ChartReportRecipient[] = [
    {
        id: "rct-treasury-01",
        name: "Avery Chen",
        email: "avery.chen@example.com",
        team: "Treasury",
    },
    {
        id: "rct-trading-01",
        name: "Jordan Blake",
        email: "jordan.blake@example.com",
        team: "Trading",
    },
    {
        id: "rct-research-01",
        name: "Morgan Lee",
        email: "morgan.lee@example.com",
        team: "Research",
    },
    {
        id: "rct-risk-01",
        name: "Riley Patel",
        email: "riley.patel@example.com",
        team: "Risk",
    },
    {
        id: "rct-ops-01",
        name: "Casey Morgan",
        email: "casey.morgan@example.com",
        team: "Operations",
    },
];

export function createMockChartReportRecipients(): readonly ChartReportRecipient[] {
    return CHART_REPORT_RECIPIENTS.map((recipient) => ({ ...recipient }));
}

export function findMockChartReportRecipient(
    id: string,
): ChartReportRecipient | undefined {
    const recipient = CHART_REPORT_RECIPIENTS.find(
        (candidate) => candidate.id === id,
    );
    return recipient ? { ...recipient } : undefined;
}

export function createMockChartReports(): readonly ChartReportRecord[] {
    return [];
}
