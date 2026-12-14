"use server";

import { auth } from "@clerk/nextjs/server";
import { reserveDocumentBatch } from "@/lib/ingestion/batches";
import { validatePdfUpload } from "@/lib/ingestion/validation";
import { processPdfBatch } from "@/lib/ingestion/process-pdf";
import { deleteManagedDocument, listManagedDocuments } from "@/lib/ingestion/library";
import type {
  DocumentFilters,
  DocumentStatusFilter,
  ManagedDocument,
  UploadResult,
} from "@/lib/ingestion/types";

const DOCUMENT_STATUSES: DocumentStatusFilter[] = [
  "all",
  "processing",
  "completed",
  "failed",
];

export async function processPdfFile(formData: FormData): Promise<UploadResult> {
  const { userId, sessionClaims } = await auth();

  if (!userId) {
    return { success: false, error: "You must be signed in to upload documents" };
  }

  if (sessionClaims?.metadata?.role !== "admin") {
    return { success: false, error: "Only administrators can upload documents" };
  }

  const validated = await validatePdfUpload(formData.get("pdf"));
  if (!validated.success) return validated;
  const { pdf } = validated;

  const reservation = await reserveDocumentBatch({
    sourceName: pdf.sourceName,
    contentHash: pdf.contentHash,
    uploaderId: userId,
    fileSize: pdf.bytes.byteLength,
  });

  if (reservation.status === "completed") {
    return {
      success: true,
      batchId: reservation.batchId,
      message: "This PDF has already been indexed",
    };
  }
  if (reservation.status === "processing") {
    return { success: false, error: "This PDF is already being processed" };
  }
  if (reservation.status === "storage-error") {
    return { success: false, error: reservation.error };
  }

  return processPdfBatch({
    sourceName: pdf.sourceName,
    batchId: reservation.batchId,
    uploaderId: userId,
    bytes: pdf.bytes,
  });
}

export async function listDocumentBatches(
  filters: DocumentFilters
): Promise<ManagedDocument[]> {
  await requireAdmin();
  if (
    !filters ||
    !DOCUMENT_STATUSES.includes(filters.status) ||
    typeof filters.search !== "string" ||
    filters.search.length > 100
  ) {
    throw new Error("Invalid document filters");
  }
  return listManagedDocuments(filters);
}

export async function deleteDocumentBatch(
  id: number
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  if (!Number.isSafeInteger(id) || id < 1) {
    return { success: false, error: "Invalid document ID" };
  }
  const deleted = await deleteManagedDocument(id);
  return deleted
    ? { success: true }
    : { success: false, error: "Document not found" };
}

async function requireAdmin() {
  const { userId, sessionClaims } = await auth();
  if (!userId || sessionClaims?.metadata?.role !== "admin") {
    throw new Error("Administrator access is required");
  }
}
