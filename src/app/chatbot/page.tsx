"use client";
import { useState, Fragment } from "react";
import { useChat } from "@ai-sdk/react";
import {
  PromptInput,
  PromptInputBody,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  type PromptInputMessage,
  // PromptInputToolbar,
  PromptInputFooter
} from "@/components/ai-elements/prompt-input"

// import { Response } from "@/components/ai-elements/response"
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation"
import { LoaderCircleIcon } from "lucide-react"

export default function ChatBot(){
  const [input, setInput] = useState("")
  const { messages, sendMessage, status } = useChat()

  function handleSubmit(message: PromptInputMessage){
    if(!message.text) return
    sendMessage({ text : message.text})
    setInput("")
  }
  return (
    <div className="max-w-4xl mx-auto p-6 relative size-full h-[calc(100vh-10vh)] ">
      <div className="flex flex-col h-full">
        <Conversation className="h-full">
          <ConversationContent >
            {messages?.map((message) => (
              <div key={message.id}>
                {message.parts.map((part, i) => {
                  switch(part.type){
                    case "text":
                      return (
                        <Fragment key={`${message.id}-${i}`}>
                          <Message from={message.role}>
                            <MessageContent>
                              <MessageResponse>
                                {part.text}
                              </MessageResponse>
                            </MessageContent>
                          </Message>
                        </Fragment>
                      );
                    default:
                      return null
                  }
                })}
              </div>
            ))}
            {(status === "submitted" || status === "streaming") && <LoaderCircleIcon className="animate-spin" /> }
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>
        <PromptInput onSubmit={handleSubmit} className="mt-4">
          <PromptInputBody>
            <PromptInputTextarea value={input} onChange={e => setInput(e.target.value)} />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools>
              {/* Web search, Change how deep u want to research */}
            </PromptInputTools>
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  )
}