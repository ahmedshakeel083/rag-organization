import { eq } from "drizzle-orm";
import { db } from "@/lib/db-config";
import { documentBatches, documents } from "@/lib/db-schema";
import { chunkContent } from "@/lib/chunking";
import { generateEmbeddings } from "@/lib/embeddings";
import { MAX_DOCUMENT_CHUNKS } from "@/lib/constants";
import { extractPdfText } from "./pdf-text";
import { PdfValidationError, type UploadResult } from "./types";

type ProcessInput = {
  batchId: number;
  uploaderId: string;
  sourceName: string;
  bytes: Uint8Array;
};

export async function processPdfBatch(input: ProcessInput): Promise<UploadResult> {
  try {
    const { text, pageCount } = await extractPdfText(input.bytes);
    const chunks = await chunkContent(text);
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

async function saveChunks(batchId: number, chunks: string[]) {
  const embeddings = await generateEmbeddings(chunks);
  await db.insert(documents).values(
    chunks.map((content, chunkIndex) => ({
      batchId,
      content,
      embedding: embeddings[chunkIndex],
      chunkIndex,
    }))
  );
}

async function markBatchCompleted(batchId: number, pageCount: number, chunkCount: number) {
  await db
    .update(documentBatches)
    .set({ status: "completed", pageCount, chunkCount, completedAt: new Date(), error: null })
    .where(eq(documentBatches.id, batchId));
}

async function markBatchFailed(input: ProcessInput, error: unknown): Promise<UploadResult> {
  const message =
    error instanceof PdfValidationError ? error.message : "Failed to process the PDF";
  await db
    .update(documentBatches)
    .set({ status: "failed", error: message, completedAt: new Date() })
    .where(eq(documentBatches.id, input.batchId));

  console.error("PDF ingestion failed", {
    batchId: input.batchId,
    uploaderId: input.uploaderId,
    sourceName: input.sourceName,
    error: error instanceof Error ? error.message : "Unknown error",
  });
  return { success: false, error: message };
}
