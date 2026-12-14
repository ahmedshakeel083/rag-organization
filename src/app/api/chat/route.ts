import { 
  convertToModelMessages, 
  createUIMessageStreamResponse, 
  streamText, 
  toUIMessageStream, 
  UIMessage,
  tool,
  InferUITools,
  UIDataTypes,
  stepCountIs
} from "ai";
import { openai } from "@ai-sdk/openai";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { searchDocuments } from "@/lib/search";

const tools = {
  searchKnowledgeBase: tool({
    description: "Search the knowledge base for the relevant information",
    inputSchema: z.object({
      query: z.string().describe("The search query to find the relevant documents")
    }),
    execute: async ({ query }) => {
      try {
        const results = await searchDocuments(query, 3)
        if(!results.length) return "No relevant information found associated to query"

        const formattedResults = results
          .map((result) => {
            const page = result.pageNumber
              ? `p. ${result.pageNumber}`
              : "page unavailable";
            return `[${result.sourceName}, ${page}]\n${result.content}`;
          })
          .join("\n\n");

        return formattedResults
      } catch (error) {
        console.error(error)
        return "Insufficient information provided in the Knowledge Base"
      }

    }
  })
}

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>;

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }

    const { messages }: { messages: ChatMessage[] } = await req.json();

    const response = streamText({
      model: openai("gpt-4.1-mini"),
      messages: await convertToModelMessages(messages),
      tools,
      system: `You are a helpful assistant with access to a knowledge base.
      When users ask questions search the knowledge base for the relevant information.
      Always search before answering if the question might related to the uploaded documents.
      Base your answers on the search results when available. Cite factual claims with the exact source labels provided, such as [employee-policy.pdf, p. 4]. Never invent a source or page number. Give concise answers that correctly answer the question.`,
      prepareStep: ({ stepNumber }) =>
        stepNumber === 0
          ? {
              toolChoice: {
                type: "tool",
                toolName: "searchKnowledgeBase",
              },
            }
          : undefined,
      stopWhen: stepCountIs(2)
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ 
        stream: response.stream,
      }),
    });
  } catch (error) {
    console.error(error);
    return Response.json({error: "Failed to stream chat completion"}, {status: 500})
  }
}