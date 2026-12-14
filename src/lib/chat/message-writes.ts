import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db-config";
import { chatConversations, chatMessages } from "@/lib/db-schema";
import { createConversationTitle } from "./conversations";
import type { ChatCitation } from "./types";

export async function saveUserMessage(
  ownerId: string,
  conversationId: string,
  messageId: string,
  text: string
) {
  const [conversation] = await db
    .select({ title: chatConversations.title })
    .from(chatConversations)
    .where(
      and(
        eq(chatConversations.id, conversationId),
        eq(chatConversations.ownerId, ownerId)
      )
    )
    .limit(1);
  if (!conversation) return false;

  const [inserted] = await db
    .insert(chatMessages)
    .values({ conversationId, messageId, role: "user", text })
    .onConflictDoNothing({
      target: [chatMessages.conversationId, chatMessages.messageId],
    })
    .returning({ id: chatMessages.id });
  if (!inserted && !(await hasSameUserMessage(conversationId, messageId, text))) {
    return false;
  }

  await db
    .update(chatConversations)
    .set({
      title: conversation.title === "New conversation"
        ? createConversationTitle(text)
        : conversation.title,
      updatedAt: new Date(),
    })
    .where(eq(chatConversations.id, conversationId));
  return true;
}

export async function saveAssistantMessage(
  conversationId: string,
  messageId: string,
  text: string,
  citations: ChatCitation[]
) {
  await db
    .insert(chatMessages)
    .values({ conversationId, messageId, role: "assistant", text, citations })
    .onConflictDoUpdate({
      target: [chatMessages.conversationId, chatMessages.messageId],
      set: { text, citations },
    });
  await db
    .update(chatConversations)
    .set({ updatedAt: new Date() })
    .where(eq(chatConversations.id, conversationId));
}

async function hasSameUserMessage(conversationId: string, messageId: string, text: string) {
  const [existing] = await db
    .select({ text: chatMessages.text })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.conversationId, conversationId),
        eq(chatMessages.messageId, messageId),
        eq(chatMessages.role, "user")
      )
    )
    .limit(1);
  return existing?.text === text;
}
