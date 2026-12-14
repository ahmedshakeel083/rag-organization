import { eq } from "drizzle-orm";
import { db } from "@/lib/db-config";
import { documentBatches, documents } from "@/lib/db-schema";
import { PdfStorageError } from "@/lib/storage/pdf-store";
import { deletePdfForBatch } from "./pdf-storage";
import { PdfValidationError, type UploadResult } from "./types";

type FailedBatch = {
  batchId: number;
  uploaderId: string;
  sourceName: string;
};

export async function markBatchFailed(
  batch: FailedBatch,
  error: unknown
): Promise<UploadResult> {
  const message =
    error instanceof PdfValidationError || error instanceof PdfStorageError
      ? error.message
      : "Failed to process the PDF";
  await db
    .update(documentBatches)
    .set({ status: "failed", error: message, completedAt: new Date() })
    .where(eq(documentBatches.id, batch.batchId));
  await db.delete(documents).where(eq(documents.batchId, batch.batchId));

  let cleanupFailed = false;
  try {
    await deletePdfForBatch(batch.batchId);
  } catch (cleanupError) {
    cleanupFailed = true;
    console.error("PDF storage cleanup failed", {
      batchId: batch.batchId,
      error:
        cleanupError instanceof Error ? cleanupError.message : "Unknown storage error",
    });
  }

  console.error("PDF ingestion failed", {
    batchId: batch.batchId,
    uploaderId: batch.uploaderId,
    sourceName: batch.sourceName,
    error: error instanceof Error ? error.message : "Unknown error",
  });
  return {
    success: false,
    error: cleanupFailed
      ? `${message}. Storage cleanup is pending; retry this document later.`
      : message,
  };
}
