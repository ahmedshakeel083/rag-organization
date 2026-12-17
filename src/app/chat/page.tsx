import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { listConversations } from "@/lib/chat/conversations";
import { loadMessages } from "@/lib/chat/messages";
import { ChatWorkspace } from "./workspace";

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-screen flex justify-center items-center p-6 text-muted-foreground">
          Loading your conversations...
        </div>
      }
    >
      <ChatPageContent />
    </Suspense>
  );
}

async function ChatPageContent() {
  const { userId } = await auth();
  if (!userId) return null;

  const page = await listConversations(userId);
  const active = page.items[0] ?? null;
  const messages = active ? await loadMessages(userId, active.id) : [];

  return (
    <ChatWorkspace
      initialConversations={page.items.map((item) => ({
        ...item,
        updatedAt: item.updatedAt.toISOString(),
      }))}
      nextCursor={page.nextCursor}
      initialConversationId={active?.id ?? null}
      initialMessages={messages}
    />
  );
}
