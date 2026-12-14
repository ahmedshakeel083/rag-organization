export type UploadResult =
  | { success: true; message: string; batchId: number }
  | { success: false; error: string };

export type ValidatedPdf = {
  bytes: Uint8Array;
  sourceName: string;
  contentHash: string;
};

export type DocumentStatusFilter = "all" | "processing" | "completed" | "failed";

export type DocumentFilters = {
  search: string;
  status: DocumentStatusFilter;
};

export type ManagedDocument = {
  id: number;
  sourceName: string;
  uploaderId: string;
  fileSize: number;
  pageCount: number | null;
  chunkCount: number;
  status: string;
  error: string | null;
  createdAt: string;
};

export class PdfValidationError extends Error {}
