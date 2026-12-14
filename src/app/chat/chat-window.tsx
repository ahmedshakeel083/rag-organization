"use client";

import { useMemo, useState } from "react";
import { DefaultChatTransport } from "ai";
import { useChat } from "@ai-sdk/react";
import type { PromptInputMessage } from "@/components/ai-elements/prompt-input";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { StoredChatMessage } from "@/lib/chat/types";
import { ChatComposer } from "./chat-composer";
import { ChatMessages } from "./chat-messages";

type Props = {
  conversationId: string | "";
  initialMessages: StoredChatMessage[];
  onConversationTitle: (title: string) => void;
};

export function ChatWindow({ conversationId, initialMessages, onConversationTitle }: Props) {
  const [error, setError] = useState<string | null>(null);
  const transport = useMemo(
    () =>
      new DefaultChatTransport<StoredChatMessage>({
        api: "/api/chat",
        prepareSendMessagesRequest: ({ id, messages }) => ({
          body: { conversationId: id, message: messages.at(-1) },
        }),
      }),
    []
  );
  const { messages, sendMessage, regenerate, status, clearError } = useChat<StoredChatMessage>({
    id: conversationId,
    messages: initialMessages,
    transport,
    onError: () => setError("The reply failed. You can retry your question or send another."),
  });
  const busy = status === "submitted" || status === "streaming";

  async function submit(message: PromptInputMessage) {
    const text = message.text.trim();
    if (!text || busy) return;
    setError(null);
    clearError();
    onConversationTitle(text.length > 117 ? `${text.slice(0, 117)}...` : text);
    try {
      await sendMessage({ text });
    } catch {
      setError("The reply failed. You can retry your question or send another.");
    }
  }

  async function retryLastQuestion() {
    const lastQuestion = [...messages].reverse().find((message) => message.role === "user");
    if (!lastQuestion) return;
    setError(null);
    clearError();
    try {
      await regenerate({ messageId: lastQuestion.id });
    } catch {
      setError("The reply failed again. Please try again later.");
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {error && (
        <Alert variant="destructive">
          <AlertDescription className="flex items-center justify-between gap-3">
            <span>{error}</span>
            <Button onClick={() => void retryLastQuestion()} size="sm" variant="outline">
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}
      <Conversation className="min-h-0 flex-1">
        <ConversationContent className="gap-5">
          <ChatMessages conversationId={conversationId} messages={messages} />
          {busy && <Spinner aria-label="Assistant is responding" />}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <ChatComposer busy={busy} onSubmit={(message) => void submit(message)} />
    </div>
  );
}
