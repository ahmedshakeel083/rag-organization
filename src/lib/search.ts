import { and, cosineDistance, desc, eq, gt, sql } from "drizzle-orm"
import { db } from "./db-config"
import { documentBatches, documents } from "./db-schema"
import { generateEmbedding } from "./embeddings"

export async function searchDocuments(
  query: string,
  limit: number = 5,
  threshold: number = 0.25
) {
  const embedding = await generateEmbedding(query)
  
  const similarity = sql<number>`1 - (${cosineDistance(documents.embedding, embedding)})`

  const similarDocuments = await db
  .select({
    id: documents.id,
    batchId: documents.batchId,
    content: documents.content,
    similarity,
    sourceName: documentBatches.sourceName,
    pageNumber: documents.pageNumber,
  })
  .from(documents)
  .innerJoin(documentBatches, eq(documents.batchId, documentBatches.id))
  .where(and(gt(similarity, threshold), eq(documentBatches.status, "completed")))
  .orderBy(desc(similarity))
  .limit(limit)

  return similarDocuments
}