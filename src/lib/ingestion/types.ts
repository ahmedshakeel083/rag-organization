export type UploadResult =
  | { success: true; message: string; batchId: number }
  | { success: false; error: string };

export type ValidatedPdf = {
  bytes: Uint8Array;
  sourceName: string;
  contentHash: string;
};

export class PdfValidationError extends Error {}
