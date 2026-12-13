"use server";

import { auth } from "@clerk/nextjs/server";
import { reserveDocumentBatch } from "@/lib/ingestion/batches";
import { validatePdfUpload } from "@/lib/ingestion/validation";
import { processPdfBatch } from "@/lib/ingestion/process-pdf";
import type { UploadResult } from "@/lib/ingestion/types";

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

  return processPdfBatch({
    batchId: reservation.batchId,
    uploaderId: userId,
    sourceName: pdf.sourceName,
    bytes: pdf.bytes,
  });
}
