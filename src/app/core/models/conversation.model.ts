export type MessageRole = "user" | "assistant" | "system";

export interface ChatMessage {
  role: MessageRole;
  content: string;
  tokenCount: number;
  createdAt: string;
  /** Set client-side while a reply is still streaming in. */
  streaming?: boolean;
}

export interface Conversation {
  _id: string;
  title: string;
  messages: ChatMessage[];
  totalTokensUsed: number;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationSummary {
  _id: string;
  title: string;
  totalTokensUsed: number;
  createdAt: string;
  updatedAt: string;
}
