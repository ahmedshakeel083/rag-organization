import { createHash } from "node:crypto";
import { MAX_FILE_SIZE_BYTES } from "@/lib/constants";
import type { ValidatedPdf } from "./types";

type ValidationResult =
  | { success: true; pdf: ValidatedPdf }
  | { success: false; error: string };

export async function validatePdfUpload(
  value: FormDataEntryValue | null
): Promise<ValidationResult> {
  if (!(value instanceof File)) {
    return { success: false, error: "A PDF file is required" };
  }
  if (value.size === 0) {
    return { success: false, error: "The PDF file is empty" };
  }
  if (value.size > MAX_FILE_SIZE_BYTES) {
    return { success: false, error: "PDF files must be 10 MB or smaller" };
  }
  if (value.type && value.type !== "application/pdf") {
    return { success: false, error: "The uploaded file must be a PDF" };
  }

  const sourceName = value.name.replace(/[\r\n]/g, "").trim().slice(0, 255);
  if (!sourceName.toLowerCase().endsWith(".pdf")) {
    return { success: false, error: "The uploaded file must have a .pdf extension" };
  }

  const bytes = new Uint8Array(await value.arrayBuffer());
  const signature = String.fromCharCode(...bytes.slice(0, 5));
  if (bytes.byteLength < 5 || signature !== "%PDF-") {
    return { success: false, error: "The uploaded file is not a valid PDF" };
  }

  return {
    success: true,
    pdf: {
      bytes,
      sourceName,
      contentHash: createHash("sha256").update(bytes).digest("hex"),
    },
  };
}
