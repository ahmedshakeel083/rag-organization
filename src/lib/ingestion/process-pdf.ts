import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db-config";
import { documentBatches, documents } from "@/lib/db-schema";
import { chunkContent } from "@/lib/chunking";
import { generateEmbeddings } from "@/lib/embeddings";
import { MAX_DOCUMENT_CHUNKS } from "@/lib/constants";
import { extractPdfText } from "./pdf-text";
import { markBatchFailed } from "./mark-failed";
import { storePdfForBatch } from "./pdf-storage";
import { PdfValidationError, type UploadResult } from "./types";

type ProcessInput = {
  sourceName: string;
  batchId: number;
  uploaderId: string;
  bytes: Uint8Array;
};

type PageChunk = { content: string; pageNumber: number };

export async function processPdfBatch(input: ProcessInput): Promise<UploadResult> {
  try {
    await storePdfForBatch(input.batchId, input.bytes);
    const { pages, pageCount } = await extractPdfText(input.bytes);
    const chunks = (
      await Promise.all(
        pages.map(async (page) =>
          (await chunkContent(page.text)).map((content) => ({
            content,
            pageNumber: page.pageNumber,
          }))
        )
      )
    ).flat();
    if (chunks.length === 0) {
      throw new PdfValidationError("No searchable text was found in the PDF");
    }
    if (chunks.length > MAX_DOCUMENT_CHUNKS) {
      throw new PdfValidationError(
        `The PDF produced too many chunks; the limit is ${MAX_DOCUMENT_CHUNKS}`
      );
    }

    await saveChunks(input.batchId, chunks);
    await markBatchCompleted(input.batchId, pageCount, chunks.length);
    return {
      success: true,
      batchId: input.batchId,
      message: `Created ${chunks.length} searchable chunks`,
    };
  } catch (error) {
    return markBatchFailed(input, error);
  }
}

async function saveChunks(batchId: number, chunks: PageChunk[]) {
  const embeddings = await generateEmbeddings(chunks.map((chunk) => chunk.content));
  await db.insert(documents).values(
    chunks.map((chunk, chunkIndex) => ({
      batchId,
      content: chunk.content,
      embedding: embeddings[chunkIndex],
      chunkIndex,
      pageNumber: chunk.pageNumber,
    }))
  );
}

async function markBatchCompleted(batchId: number, pageCount: number, chunkCount: number) {
  await db
    .update(documentBatches)
    .set({ status: "completed", pageCount, chunkCount, completedAt: new Date(), error: null })
    .where(and(eq(documentBatches.id, batchId), eq(documentBatches.status, "processing")));
}
