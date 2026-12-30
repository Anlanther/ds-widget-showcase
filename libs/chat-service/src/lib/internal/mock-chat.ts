import type { ChatRequest, ChatStreamEvent } from "../chat-service.types";

/**
 * Streaming exception to the 1 to 3 second request/response mock rule:
 * the think delay happens once before the first event, deltas arrive on a
 * short cadence, and the whole reply still completes within 1 to 3 seconds.
 */
export const MIN_STREAM_TOTAL_MS = 1000;
export const MAX_STREAM_TOTAL_MS = 3000;
export const MIN_THINK_DELAY_MS = 400;
export const MAX_THINK_DELAY_MS = 800;
export const MIN_CHUNK_DELAY_MS = 20;
export const MAX_CHUNK_DELAY_MS = 90;

export interface ChatStreamPlan {
    readonly thinkDelayMs: number;
    readonly chunkDelayMs: number;
    readonly events: readonly ChatStreamEvent[];
}

function randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1) + min);
}

function textDeltas(text: string): readonly ChatStreamEvent[] {
    const tokens = text.match(/\S+\s*/g) ?? [text];
    const chunks: string[] = [];
    for (let index = 0; index < tokens.length; index += 2) {
        chunks.push(tokens.slice(index, index + 2).join(""));
    }
    return chunks.map((delta) => ({ type: "text-delta", delta }));
}

function reasoningDeltas(text: string): readonly ChatStreamEvent[] {
    const tokens = text.match(/\S+\s*/g) ?? [text];
    const chunks: string[] = [];
    for (let index = 0; index < tokens.length; index += 3) {
        chunks.push(tokens.slice(index, index + 3).join(""));
    }
    return chunks.map((delta) => ({ type: "reasoning-delta", delta }));
}

function defaultReply(prompt: string, attachmentCount: number): string {
    const trimmed = prompt.trim().slice(0, 120);
    const attachmentLine =
        attachmentCount > 0
            ? `I received ${attachmentCount} attachment${attachmentCount === 1 ? "" : "s"} with this prompt.\n\n`
            : "";
    return `${attachmentLine}Here is a mock streaming reply for **${trimmed}**:

- Responses stream token by token through \`ChatService.streamReply\`.
- Try a prompt containing \`code\`, \`tools\`, \`source\`, or \`error\` to exercise the other states.
- Stop a reply at any time to keep the partial message with an interrupted marker.

Ask a follow-up when you are ready.`;
}

function codeReply(): string {
    return `Here is a small TypeScript helper:

\`\`\`ts
export function add(a: number, b: number): number {
    return a + b;
}
\`\`\`

This reply streams an unclosed fence while it is in flight; the renderer closes it for display and uses the exact text once complete.`;
}

function buildEvents(request: ChatRequest): readonly ChatStreamEvent[] {
    const prompt = request.prompt;
    const lower = prompt.toLowerCase();
    const attachments = request.attachments?.length ?? 0;

    if (lower.includes("error")) {
        const events: ChatStreamEvent[] = [
            ...textDeltas("I started working on a reply, but the mock stream "),
            {
                type: "error",
                message:
                    "The mock assistant stream failed while generating a reply.",
            },
        ];
        return events;
    }

    if (lower.includes("tools")) {
        return [
            ...reasoningDeltas(
                "I will inspect the workspace data first, then summarize the result.",
            ),
            { type: "tool-start", id: "tool-1", name: "workspace.lookup" },
            {
                type: "tool-result",
                id: "tool-1",
                name: "workspace.lookup",
                result: "3 matching records found",
                status: "complete",
            },
            {
                type: "source",
                id: "source-1",
                title: "Workspace lookup notes",
                url: "https://example.com/workspace-lookup-notes",
                kind: "pdf",
                snippet:
                    "The workspace lookup returned three matching records across the active client and instrument filters.",
                page: 4,
                section: "Lookup results",
                publishedAt: "2026-11-18T09:00:00.000Z",
            },
            ...textDeltas(
                "The lookup completed and returned **3 matching records**.\n\nUse the tool disclosure above to inspect the call details.",
            ),
            { type: "done" },
        ];
    }

    if (lower.includes("code")) {
        return [...textDeltas(codeReply()), { type: "done" }];
    }

    if (lower.includes("source")) {
        return [
            {
                type: "source",
                id: "source-1",
                title: "Mock source document",
                url: "https://example.com/mock-source-document.pdf",
                kind: "pdf",
                snippet:
                    "A short excerpt from the mock PDF document that summarizes the key findings.",
                page: 2,
                section: "Summary",
                publishedAt: "2026-10-04T14:30:00.000Z",
            },
            {
                type: "source",
                id: "source-2",
                title: "Workspace reference page",
                url: "https://example.com/workspace-reference",
                kind: "web",
                snippet:
                    "Reference documentation for workspace lookup behavior and citation links.",
                section: "Citations",
                publishedAt: "2026-11-02T08:15:00.000Z",
            },
            ...textDeltas(
                "I found two sources for this prompt. They are listed below the reply for reference.",
            ),
            { type: "done" },
        ];
    }

    return [...textDeltas(defaultReply(prompt, attachments)), { type: "done" }];
}

export function buildChatStreamPlan(request: ChatRequest): ChatStreamPlan {
    const events = buildEvents(request);
    const thinkDelayMs = randomInt(MIN_THINK_DELAY_MS, MAX_THINK_DELAY_MS);
    const targetTotalMs = randomInt(MIN_STREAM_TOTAL_MS, MAX_STREAM_TOTAL_MS);
    const remainingMs = Math.max(120, targetTotalMs - thinkDelayMs);
    const chunkDelayMs = Math.min(
        MAX_CHUNK_DELAY_MS,
        Math.max(
            MIN_CHUNK_DELAY_MS,
            Math.round(remainingMs / Math.max(1, events.length)),
        ),
    );
    return { thinkDelayMs, chunkDelayMs, events };
}
