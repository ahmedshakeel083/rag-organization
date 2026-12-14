import { and, desc, eq, lt, or } from "drizzle-orm";
import { db } from "@/lib/db-config";
import { chatConversations } from "@/lib/db-schema";

export async function listConversations(
  ownerId: string,
  cursor?: { id: string; updatedAt: Date }
) {
  const rows = await db
    .select({
      id: chatConversations.id,
      title: chatConversations.title,
      updatedAt: chatConversations.updatedAt,
    })
    .from(chatConversations)
    .where(
      and(
        eq(chatConversations.ownerId, ownerId),
        cursor
          ? or(
              lt(chatConversations.updatedAt, cursor.updatedAt),
              and(
                eq(chatConversations.updatedAt, cursor.updatedAt),
                lt(chatConversations.id, cursor.id)
              )
            )
          : undefined
      )
    )
    .orderBy(desc(chatConversations.updatedAt), desc(chatConversations.id))
    .limit(51);
  const hasMore = rows.length > 50;
  const items = rows.slice(0, 50);
  const last = items.at(-1);
  return {
    items,
    nextCursor:
      hasMore && last
        ? { id: last.id, updatedAt: last.updatedAt.toISOString() }
        : null,
  };
}

export async function createConversation(ownerId: string) {
  const [conversation] = await db
    .insert(chatConversations)
    .values({ ownerId, updatedAt: new Date() })
    .returning({
      id: chatConversations.id,
      title: chatConversations.title,
      updatedAt: chatConversations.updatedAt,
    });
  return conversation;
}

export function createConversationTitle(text: string) {
  const title = text.replace(/\s+/g, " ").trim();
  return title.length > 117 ? `${title.slice(0, 117)}...` : title || "New conversation";
}

export async function ownsConversation(ownerId: string, id: string) {
  const [conversation] = await db
    .select({ id: chatConversations.id })
    .from(chatConversations)
    .where(and(eq(chatConversations.id, id), eq(chatConversations.ownerId, ownerId)))
    .limit(1);
  return Boolean(conversation);
}

export async function deleteConversation(ownerId: string, id: string) {
  const [deleted] = await db
    .delete(chatConversations)
    .where(and(eq(chatConversations.id, id), eq(chatConversations.ownerId, ownerId)))
    .returning({ id: chatConversations.id });
  return Boolean(deleted);
}
