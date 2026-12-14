"use server";

import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import {
  createConversation,
  deleteConversation,
  listConversations,
  ownsConversation,
} from "@/lib/chat/conversations";
import { saveFeedback } from "@/lib/chat/feedback";
import { loadMessages } from "@/lib/chat/messages";

const idSchema = z.string().uuid();
const cursorSchema = z.object({
  id: idSchema,
  updatedAt: z.string().datetime(),
});
const feedbackSchema = z.object({
  conversationId: idSchema,
  messageId: z.string().min(1).max(255),
  rating: z.enum(["helpful", "not_helpful"]),
  comment: z.string().trim().max(2000).nullable(),
});

export async function listMyConversations(cursor?: unknown) {
  const userId = await requireUser();
  const parsed = cursorSchema.safeParse(cursor);
  if (cursor !== undefined && !parsed.success) throw new Error("Invalid cursor");
  const page = await listConversations(
    userId,
    parsed.success
      ? { ...parsed.data, updatedAt: new Date(parsed.data.updatedAt) }
      : undefined
  );
  return {
    items: page.items.map((item) => ({
      ...item,
      updatedAt: item.updatedAt.toISOString(),
    })),
    nextCursor: page.nextCursor,
  };
}

export async function createMyConversation() {
  const userId = await requireUser();
  const conversation = await createConversation(userId);
  return { ...conversation, updatedAt: conversation.updatedAt.toISOString() };
}

export async function loadMyConversation(id: string) {
  const userId = await requireUser();
  if (!idSchema.safeParse(id).success || !(await ownsConversation(userId, id))) {
    throw new Error("Conversation not found");
  }
  return loadMessages(userId, id);
}

export async function deleteMyConversation(id: string) {
  const userId = await requireUser();
  if (!idSchema.safeParse(id).success) return false;
  return deleteConversation(userId, id);
}

export async function submitChatFeedback(input: unknown) {
  const userId = await requireUser();
  const parsed = feedbackSchema.safeParse(input);
  if (!parsed.success) throw new Error("Invalid feedback");
  return saveFeedback(userId, parsed.data.conversationId, parsed.data.messageId, {
    rating: parsed.data.rating,
    comment: parsed.data.comment || null,
  });
}

async function requireUser() {
  const { userId } = await auth();
  if (!userId) throw new Error("You must be signed in to access chat");
  return userId;
}
