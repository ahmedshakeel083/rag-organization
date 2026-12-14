"use client";

import { useState } from "react";
import type { StoredChatMessage } from "@/lib/chat/types";
import {
  createMyConversation,
  deleteMyConversation,
  listMyConversations,
  loadMyConversation,
} from "./actions";
import type { ConversationSummary } from "./chat-sidebar";

type Init = {
  initialConversations: ConversationSummary[];
  initialConversationId: string | null;
  initialMessages: StoredChatMessage[];
  nextCursor: { id: string; updatedAt: string } | null;
};

export function useChatWorkspace(init: Init) {
  const [conversations, setConversations] = useState(init.initialConversations);
  const [activeId, setActiveId] = useState(init.initialConversationId);
  const [messages, setMessages] = useState(init.initialMessages);
  const [nextCursor, setNextCursor] = useState(init.nextCursor);
  const [error, setError] = useState<string | null>(null);
  async function startConversation() {
    try {
      const created = await createMyConversation();
      setConversations((items) => [created, ...items]);
      setActiveId(created.id);
      setMessages([]);
      setError(null);
    } catch {
      setError("Could not start a new conversation. Please try again.");
    }
  }

  async function selectConversation(id: string) {
    try {
      setMessages(await loadMyConversation(id));
      setActiveId(id);
      setError(null);
    } catch {
      setError("Could not load that conversation. Please try again.");
    }
  }

  async function removeConversation(id: string) {
    try {
      if (!(await deleteMyConversation(id))) throw new Error("Not found");
      setConversations((items) => items.filter((item) => item.id !== id));
      if (activeId === id) {
        setActiveId(null);
        setMessages([]);
      }
      setError(null);
    } catch {
      setError("Could not delete the conversation. Please try again.");
    }
  }

  async function loadOlder() {
    if (!nextCursor) return;
    try {
      const page = await listMyConversations(nextCursor);
      setConversations((items) => [...items, ...page.items]);
      setNextCursor(page.nextCursor);
    } catch {
      setError("Could not load older conversations. Please try again.");
    }
  }
  function updateConversationTitle(title: string) {
    setConversations((items) => {
      const current = items.find((item) => item.id === activeId);
      if (!current) return items;
      return [
        {
          ...current,
          title: current.title === "New conversation" ? title : current.title,
          updatedAt: new Date().toISOString(),
        },
        ...items.filter((item) => item.id !== activeId),
      ];
    });
  }

  return {
    conversations,
    activeId,
    messages,
    nextCursor,
    error,
    startConversation,
    selectConversation,
    removeConversation,
    loadOlder,
    updateConversationTitle,
  };
}
