import type { UIMessage } from "ai";

export type ChatCitation = {
  batchId: number;
  sourceName: string;
  pageNumber: number | null;
};

export type ChatFeedback = {
  rating: "helpful" | "not_helpful";
  comment: string | null;
};

export type ChatMetadata = {
  citations?: ChatCitation[];
  feedback?: ChatFeedback | null;
};

export type StoredChatMessage = UIMessage<ChatMetadata>;
