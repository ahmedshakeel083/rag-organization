import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters"
import { MAX_CHUNKS_OVERLAP, MAX_CHUNKS_SIZE } from "./constants"

export const textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: MAX_CHUNKS_SIZE,
  chunkOverlap: MAX_CHUNKS_OVERLAP,
  separators: ["\n\n", "\n", ". ", " ", ""],
})

export async function chunkContent(content: string){
  return await textSplitter.splitText(content.trim())
}