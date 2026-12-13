import { PDFParse } from "pdf-parse";
import { MAX_EXTRACTED_CHARS, MAX_PDF_PAGES } from "@/lib/constants";
import { PdfValidationError } from "./types";

export async function extractPdfText(bytes: Uint8Array) {
  const parser = new PDFParse({ data: bytes });
  try {
    const info = await parser.getInfo();
    if (info.total > MAX_PDF_PAGES) {
      throw new PdfValidationError(
        `PDFs must contain ${MAX_PDF_PAGES} pages or fewer`
      );
    }

    const { text } = await parser.getText({ pageJoiner: "\n\n" });
    const normalizedText = text.trim();
    if (!normalizedText) {
      throw new PdfValidationError("No searchable text was found in the PDF");
    }
    if (normalizedText.length > MAX_EXTRACTED_CHARS) {
      throw new PdfValidationError("The extracted PDF text is too large to process");
    }
    return { text: normalizedText, pageCount: info.total };
  } finally {
    await parser.destroy();
  }
}
