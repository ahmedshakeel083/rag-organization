"use client";

import { useState } from "react";
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";

export function ChatComposer({
  busy,
  onSubmit,
}: {
  busy: boolean;
  onSubmit: (message: PromptInputMessage) => void;
}) {
  const [input, setInput] = useState("");
  return (
    <PromptInput
      onSubmit={(message) => {
        onSubmit(message);
        if (message.text.trim()) setInput("");
      }}
    >
      <PromptInputBody>
        <PromptInputTextarea
          disabled={busy}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask a question about your organization’s documents"
          value={input}
        />
      </PromptInputBody>
      <PromptInputFooter>
        <PromptInputSubmit disabled={busy || !input.trim()} />
      </PromptInputFooter>
    </PromptInput>
  );
}
