"use server";

import { PDFParse }  from "pdf-parse";
import { db } from "@/lib/db-config";
import { documents } from "@/lib/db-schema";
import { generateEmbeddings } from "@/lib/embeddings";
import { chunkContent } from "@/lib/chunking";

export async function processPdfFile(formData: FormData){
  try {
    const pdfFIle = formData.get("pdf") as File

    const bytes = await pdfFIle.arrayBuffer()
    const buffer = Buffer.from(bytes);
    const data = new PDFParse(buffer)
    const { text } = await data.getText()
    
    if(!text || text.trim().length) {
      return {
        success: false,
        error: "No text found in PDF"
      }
    }
    
    const chunks = await chunkContent(text)
    const embeddings = await generateEmbeddings(chunks)
  
    const records = chunks.map((chunk, index) => {
      return {
        content: chunk,
        embedding: embeddings[index]
      }
    })
  
    await db.insert(documents).values(records)
  
    return {
      success: true,
      message: `Create ${records.length} searchable chunks`
    }
  } catch(error) {
    console.error(error)
    return {
      success: false,
      error: "Failed to process PDF for text"
    }
  }
}