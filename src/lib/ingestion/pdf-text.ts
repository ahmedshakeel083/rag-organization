import { MAX_EXTRACTED_CHARS, MAX_PDF_PAGES } from "@/lib/constants";
import { PdfValidationError } from "./types";

export async function extractPdfText(bytes: Uint8Array) {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: bytes });
  try {
    const info = await parser.getInfo();
    if (info.total > MAX_PDF_PAGES) {
      throw new PdfValidationError(
        `PDFs must contain ${MAX_PDF_PAGES} pages or fewer`
      );
    }

    const result = await parser.getText({ pageJoiner: "\n\n" });
    const pages = result.pages
      .map((page) => ({ pageNumber: page.num, text: page.text.trim() }))
      .filter((page) => page.text.length > 0);
    const normalizedText = pages.map((page) => page.text).join("\n\n");
    if (!normalizedText) {
      throw new PdfValidationError("No searchable text was found in the PDF");
    }
    if (normalizedText.length > MAX_EXTRACTED_CHARS) {
      throw new PdfValidationError("The extracted PDF text is too large to process");
    }
    return { pages, pageCount: info.total };
  } finally {
    await parser.destroy();
  }
}
