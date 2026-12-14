"use client";

import { Fragment } from "react";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import type { StoredChatMessage } from "@/lib/chat/types";
import { ChatSources } from "./chat-sources";
import { MessageFeedback } from "./message-feedback";

type Props = { conversationId: string; messages: StoredChatMessage[] };

export function ChatMessages({ conversationId, messages }: Props) {
  return messages.map((message) => (
    <div className="space-y-2" key={message.id}>
      {message.parts.map((part, index) =>
        part.type === "text" ? (
          <Fragment key={`${message.id}-${index}`}>
            <Message from={message.role}>
              <MessageContent><MessageResponse>{part.text}</MessageResponse></MessageContent>
            </Message>
          </Fragment>
        ) : null
      )}
      {message.role === "assistant" && message.metadata && (
        <div className="pl-2">
          <ChatSources citations={message.metadata?.citations ?? []} />
          <MessageFeedback
            conversationId={conversationId}
            initialFeedback={message.metadata?.feedback ?? null}
            messageId={message.id}
          />
        </div>
      )}
    </div>
  ));
}
