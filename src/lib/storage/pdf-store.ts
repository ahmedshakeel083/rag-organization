import "server-only";
import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";
import { PDF_STORAGE_BUCKET } from "@/lib/constants";

export class PdfStorageError extends Error {}

function createFilesClient() {
  const required = [
    "AWS_ACCESS_KEY_ID",
    "AWS_SECRET_ACCESS_KEY",
    "AWS_ENDPOINT_URL_S3",
  ];
  if (required.some((key) => !process.env[key])) {
    throw new Error("Neon Object Storage environment variables are missing");
  }
  return new Files({ adapter: neon({ bucket: PDF_STORAGE_BUCKET }) });
}

let files: ReturnType<typeof createFilesClient> | undefined;

function getFilesClient() {
  files ??= createFilesClient();
  return files;
}

export async function uploadPdfObject(key: string, bytes: Uint8Array) {
  try {
    await getFilesClient().upload(key, bytes, { contentType: "application/pdf" });
  } catch (error) {
    console.error("PDF object upload failed", {
      error: error instanceof Error ? error.message : "Unknown storage error",
    });
    throw new PdfStorageError("Could not store the PDF in Neon Object Storage");
  }
}

export async function deletePdfObject(key: string) {
  try {
    await getFilesClient().delete(key);
  } catch (error) {
    console.error("PDF object deletion failed", {
      error: error instanceof Error ? error.message : "Unknown storage error",
    });
    throw new PdfStorageError("Could not delete the PDF from Neon Object Storage");
  }
}

export async function createPdfReadUrl(key: string) {
  try {
    return await getFilesClient().url(key, { expiresIn: 300 });
  } catch (error) {
    console.error("PDF read URL creation failed", {
      error: error instanceof Error ? error.message : "Unknown storage error",
    });
    throw new PdfStorageError("Could not open the PDF from Server Storage");
  }
}
