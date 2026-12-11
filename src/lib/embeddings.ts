import { embed, embedMany } from "ai"
import { openai } from "@ai-sdk/openai"

export async function generateEmbedding(text: string){
  const value = text.replace("\n" , " ");
  const { embedding } = await embed({
    model: openai.embeddingModel("text-embedding-3-small"),
    value,
    dimensions: 1536
  })
  return embedding
}

export async function generateEmbeddings(texts: string[]){
  const values = texts.map(text => text.replace("\n" , " "));
  const { embeddings } = await embedMany({
    model: openai.embeddingModel("text-embedding-3-small"),
    values,
    dimensions: 1536
  })
  return embeddings
}