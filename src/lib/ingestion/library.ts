import { and, desc, eq, ilike, ne } from "drizzle-orm";
import { db } from "@/lib/db-config";
import { documentBatches } from "@/lib/db-schema";
import { deletePdfObject } from "@/lib/storage/pdf-store";
import type { DocumentFilters, ManagedDocument } from "./types";

export async function listManagedDocuments(
  filters: DocumentFilters
): Promise<ManagedDocument[]> {
  const search = filters.search.replace(/[\\%_]/g, "\\$&");
  const rows = await db
    .select({
      id: documentBatches.id,
      sourceName: documentBatches.sourceName,
      uploaderId: documentBatches.uploaderId,
      fileSize: documentBatches.fileSize,
      pageCount: documentBatches.pageCount,
      chunkCount: documentBatches.chunkCount,
      status: documentBatches.status,
      error: documentBatches.error,
      createdAt: documentBatches.createdAt,
    })
    .from(documentBatches)
    .where(
      and(
        filters.status === "all"
          ? undefined
          : eq(documentBatches.status, filters.status),
        search ? ilike(documentBatches.sourceName, `%${search}%`) : undefined
      )
    )
    .orderBy(desc(documentBatches.createdAt))
    .limit(100);

  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

export async function deleteManagedDocument(id: number): Promise<boolean> {
  const [batch] = await db
    .select({
      id: documentBatches.id,
      status: documentBatches.status,
      storageKey: documentBatches.storageKey,
    })
    .from(documentBatches)
    .where(eq(documentBatches.id, id))
    .limit(1);
  if (!batch) return false;
  if (batch.status === "processing") {
    throw new Error("Wait for PDF processing to finish before deleting it");
  }

  const marked = await db
    .update(documentBatches)
    .set({ status: "deleting" })
    .where(and(eq(documentBatches.id, id), ne(documentBatches.status, "processing")))
    .returning({ id: documentBatches.id });
  if (!marked.length) {
    throw new Error("Document status changed; refresh the library and try again");
  }
  if (batch.storageKey) {
    try {
      await deletePdfObject(batch.storageKey);
    } catch (error) {
      console.error("PDF object deletion failed", {
        batchId: id,
        error: error instanceof Error ? error.message : "Unknown storage error",
      });
      throw new Error("PDF deletion is pending because object storage is unavailable");
    }
  }

  const deleted = await db
    .delete(documentBatches)
    .where(eq(documentBatches.id, id))
    .returning({ id: documentBatches.id });
  return deleted.length > 0;
}
