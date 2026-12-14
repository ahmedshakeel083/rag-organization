import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db-config";
import { chatConversations, chatFeedback, chatMessages } from "@/lib/db-schema";
import type { ChatFeedback, StoredChatMessage } from "./types";

export async function loadMessages(ownerId: string, conversationId: string) {
  const rows = await db
    .select({
      messageId: chatMessages.messageId,
      role: chatMessages.role,
      text: chatMessages.text,
      citations: chatMessages.citations,
      rating: chatFeedback.rating,
      comment: chatFeedback.comment,
    })
    .from(chatMessages)
    .innerJoin(chatConversations, eq(chatMessages.conversationId, chatConversations.id))
    .leftJoin(chatFeedback, eq(chatFeedback.messageId, chatMessages.id))
    .where(
      and(
        eq(chatMessages.conversationId, conversationId),
        eq(chatConversations.ownerId, ownerId)
      )
    )
    .orderBy(asc(chatMessages.createdAt), asc(chatMessages.id));

  return rows.map((row): StoredChatMessage => ({
    id: row.messageId,
    role: row.role === "assistant" ? "assistant" : "user",
    parts: [{ type: "text", text: row.text }],
    ...(row.role === "assistant"
      ? {
          metadata: {
            citations: row.citations,
            feedback:
              row.rating === "helpful" || row.rating === "not_helpful"
                ? { rating: row.rating, comment: row.comment } satisfies ChatFeedback
                : null,
          },
        }
      : {}),
  }));
}
