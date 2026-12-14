"use client";

import type { StoredChatMessage } from "@/lib/chat/types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ChatSidebar, type ConversationSummary } from "./chat-sidebar";
import { ChatWindow } from "./chat-window";
import { useChatWorkspace } from "./workspace-state";

type Props = {
  initialConversations: ConversationSummary[];
  initialConversationId: string | null;
  initialMessages: StoredChatMessage[];
  nextCursor: { id: string; updatedAt: string } | null;
};

export function ChatWorkspace(props: Props) {
  const chat = useChatWorkspace(props);
  return (
    <main className="mx-auto flex h-[calc(100vh-4rem)] w-full gap-4 p-4 px-[200px]">
      <ChatSidebar
        conversations={chat.conversations}
        activeId={chat.activeId}
        hasMore={Boolean(chat.nextCursor)}
        onCreate={() => void chat.startConversation()}
        onLoadMore={() => void chat.loadOlder()}
        onSelect={(id) => void chat.selectConversation(id)}
        onDelete={(id) => void chat.removeConversation(id)}
      />
      <section className="flex min-w-0 flex-1 flex-col">
        {chat.error && (
          <Alert variant="destructive">
            <AlertDescription>{chat.error}</AlertDescription>
          </Alert>
        )}
        {chat.activeId ? (
          <ChatWindow
            key={chat.activeId}
            conversationId={chat.activeId}
            initialMessages={chat.messages}
            onConversationTitle={chat.updateConversationTitle}
          />
        ) : (
          <div className="grid flex-1 place-items-center text-muted-foreground">
            Start a new conversation or choose one from your history.
          </div>
        )}
      </section>
    </main>
  );
}
