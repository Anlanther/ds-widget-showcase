export type ChatRole = "user" | "assistant" | "system" | "tool";

export type ChatMessageStatus =
    "complete" | "streaming" | "interrupted" | "error";

export type ChatToolCallStatus = "running" | "complete" | "error";

export interface ChatAttachment {
    readonly id: string;
    readonly name: string;
    readonly size: number;
    readonly kind?: string;
    readonly url?: string;
}

export type ChatSourceKind = "pdf" | "web";

export interface ChatSource {
    readonly id: string;
    readonly title: string;
    readonly url?: string;
    readonly kind?: ChatSourceKind;
    readonly snippet?: string;
    readonly page?: number;
    readonly section?: string;
    readonly publishedAt?: string;
}

export interface ChatSourceStreamEvent extends ChatSource {
    readonly type: "source";
}

export interface ChatToolCall {
    readonly id: string;
    readonly name: string;
    readonly status: ChatToolCallStatus;
    readonly result?: string;
}

export interface ChatRequest {
    readonly prompt: string;
    readonly conversationId?: string;
    readonly attachments?: readonly ChatAttachment[];
}

export type ChatStreamEvent =
    | { readonly type: "text-delta"; readonly delta: string }
    | { readonly type: "reasoning-delta"; readonly delta: string }
    | {
          readonly type: "tool-start";
          readonly id: string;
          readonly name: string;
      }
    | {
          readonly type: "tool-result";
          readonly id: string;
          readonly name: string;
          readonly result: string;
          readonly status?: "complete" | "error";
      }
    | ChatSourceStreamEvent
    | { readonly type: "done" }
    | { readonly type: "error"; readonly message: string };

export type ChatStreamEventType = ChatStreamEvent["type"];
