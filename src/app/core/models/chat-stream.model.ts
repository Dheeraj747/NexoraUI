export interface ChatMetaEvent {
  type: "meta";
  conversationId: string;
  contextTruncated: boolean;
  contextTokensUsed: number;
  contextTokenBudget: number;
}

export interface ChatChunkEvent {
  type: "chunk";
  text: string;
}

export interface ChatDoneEvent {
  type: "done";
  conversationId: string;
  assistantTokens: number;
  totalTokensUsed: number;
}

export interface ChatErrorEvent {
  type: "error";
  message: string;
}

export type ChatStreamEvent = ChatMetaEvent | ChatChunkEvent | ChatDoneEvent | ChatErrorEvent;
