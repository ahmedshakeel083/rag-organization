import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db-config";
import { documentBatches } from "@/lib/db-schema";
import { uploadPdfObject, deletePdfObject } from "@/lib/storage/pdf-store";

function getPdfStorageKey(batchId: number) {
  return `pdfs/${batchId}/source.pdf`;
}

export async function storePdfForBatch(batchId: number, bytes: Uint8Array) {
  const storageKey = getPdfStorageKey(batchId);
  const updated = await db
    .update(documentBatches)
    .set({ storageKey })
    .where(and(eq(documentBatches.id, batchId), eq(documentBatches.status, "processing")))
    .returning({ id: documentBatches.id });
  if (!updated.length) throw new Error("Document batch is no longer processing");

  await uploadPdfObject(storageKey, bytes);
}

export async function deletePdfForBatch(batchId: number) {
  const [batch] = await db
    .select({ storageKey: documentBatches.storageKey })
    .from(documentBatches)
    .where(eq(documentBatches.id, batchId))
    .limit(1);
  if (batch?.storageKey) await deletePdfObject(batch.storageKey);
}
