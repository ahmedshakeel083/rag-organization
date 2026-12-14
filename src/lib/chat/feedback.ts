import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db-config";
import { chatConversations, chatFeedback, chatMessages } from "@/lib/db-schema";
import type { ChatFeedback } from "./types";

export async function saveFeedback(
  ownerId: string,
  conversationId: string,
  messageId: string,
  feedback: ChatFeedback
) {
  const [message] = await db
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .innerJoin(chatConversations, eq(chatMessages.conversationId, chatConversations.id))
    .where(
      and(
        eq(chatMessages.conversationId, conversationId),
        eq(chatConversations.ownerId, ownerId),
        eq(chatMessages.messageId, messageId),
        eq(chatMessages.role, "assistant")
      )
    )
    .limit(1);
  if (!message) return false;

  await db
    .insert(chatFeedback)
    .values({
      messageId: message.id,
      rating: feedback.rating,
      comment: feedback.comment,
    })
    .onConflictDoUpdate({
      target: chatFeedback.messageId,
      set: {
        rating: feedback.rating,
        comment: feedback.comment,
        updatedAt: new Date(),
      },
    });
  return true;
}
