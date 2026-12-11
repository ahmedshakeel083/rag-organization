import { 
  convertToModelMessages, 
  createUIMessageStreamResponse, 
  streamText, 
  toUIMessageStream, 
  UIMessage 
} from "ai";
import { openai } from "@ai-sdk/openai";


export async function POST(req: Request) {
  try {
    const { messages }: { messages: UIMessage[] } = await req.json();

    const response = streamText({
        model: openai("gpt-4o-mini"),
        messages: await convertToModelMessages(messages),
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