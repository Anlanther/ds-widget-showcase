import type { ChatStreamEvent } from "@chat-service/chat-service";

export const AI_CHAT_DEMO_FIXTURE_EVENTS: readonly ChatStreamEvent[] = [
    {
        type: "reasoning-delta",
        delta: "I will summarize the current workspace widgets and activity.",
    },
    { type: "tool-start", id: "tool-1", name: "workspace.lookup" },
    {
        type: "tool-result",
        id: "tool-1",
        name: "workspace.lookup",
        result: "Grid Demo, Chart Demo, and Core filter are placed in the workspace.",
        status: "complete",
    },
    {
        type: "source",
        id: "source-1",
        title: "Workspace lookup notes",
        url: "https://example.com/workspace-lookup-notes",
        kind: "pdf",
        snippet:
            "The workspace lookup returned three active widgets across the current app.",
        page: 4,
        section: "Lookup results",
        publishedAt: "2026-11-18T09:00:00.000Z",
    },
    {
        type: "text-delta",
        delta: "The workspace currently shows **Grid Demo**, **Chart Demo**, and **Core filter**.\n\n",
    },
    {
        type: "text-delta",
        delta: "Use the source below to inspect the lookup notes, or ask a follow-up.",
    },
    { type: "done" },
];
