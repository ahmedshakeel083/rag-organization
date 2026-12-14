import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { searchDocuments } from "@/lib/search";
import { ownsConversation } from "@/lib/chat/conversations";
import { loadMessages } from "@/lib/chat/messages";
import { saveUserMessage } from "@/lib/chat/message-writes";
import { streamChatAnswer } from "@/lib/chat/respond";
import type { ChatCitation } from "@/lib/chat/types";

const requestSchema = z.object({
  conversationId: z.string().uuid(),
  message: z.object({
    id: z.string().min(1).max(255),
    role: z.literal("user"),
    parts: z.array(
      z.object({ type: z.literal("text"), text: z.string().max(8000) })
    ).min(1).max(1),
  }),
});

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Authentication required" }, { status: 401 });

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid chat request" }, { status: 400 });
  }
  const { conversationId, message } = parsed.data;
  if (!(await ownsConversation(userId, conversationId))) {
    return Response.json({ error: "Conversation not found" }, { status: 404 });
  }

  const question = message.parts.map((part) => part.text).join("\n").trim();
  if (!question) return Response.json({ error: "Message cannot be empty" }, { status: 400 });
  if (!(await saveUserMessage(userId, conversationId, message.id, question))) {
    return Response.json({ error: "Conversation not found" }, { status: 404 });
  }

  let results;
  try {
    results = await searchDocuments(question, 3);
  } catch (error) {
    console.error("Chat document search failed", {
      error: error instanceof Error ? error.message : "Unknown search error",
    });
    return Response.json(
      { error: "Document search is temporarily unavailable. Please try again." },
      { status: 503 }
    );
  }

  const citations = getCitations(results);
  const context = results.length
    ? results.map((item, index) => {
        const page = item.pageNumber ? `, p. ${item.pageNumber}` : "";
        return `[Source ${index + 1}: ${item.sourceName}${page}]\n${item.content}`;
      }).join("\n\n")
    : "No relevant documents were found for this question.";

  return streamChatAnswer({
    conversationId,
    history: await loadMessages(userId, conversationId),
    citations,
    context,
    signal: request.signal,
  });
}

function getCitations(results: Awaited<ReturnType<typeof searchDocuments>>): ChatCitation[] {
  const unique = new Map<string, ChatCitation>();
  for (const result of results) {
    const citation = {
      batchId: result.batchId,
      sourceName: result.sourceName,
      pageNumber: result.pageNumber,
    };
    unique.set(`${citation.batchId}:${citation.pageNumber ?? "unknown"}`, citation);
  }
  return [...unique.values()];
}
