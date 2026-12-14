import { and, eq } from "drizzle-orm";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db-config";
import { documentBatches } from "@/lib/db-schema";
import { createPdfReadUrl } from "@/lib/storage/pdf-store";

export async function GET(
  request: Request,
  context: { params: Promise<{ batchId: string }> }
) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Authentication required" }, { status: 401 });

  const { batchId: rawId } = await context.params;
  const batchId = Number(rawId);
  if (!Number.isSafeInteger(batchId) || batchId < 1) {
    return Response.json({ error: "Invalid document ID" }, { status: 400 });
  }

  const [batch] = await db
    .select({
      storageKey: documentBatches.storageKey,
      pageCount: documentBatches.pageCount,
    })
    .from(documentBatches)
    .where(and(eq(documentBatches.id, batchId), eq(documentBatches.status, "completed")))
    .limit(1);
  if (!batch?.storageKey) {
    return Response.json({ error: "PDF not found" }, { status: 404 });
  }

  const page = new URL(request.url).searchParams.get("page");
  const pageNumber = page === null ? null : Number(page);
  if (
    pageNumber !== null &&
    (!Number.isSafeInteger(pageNumber) ||
      pageNumber < 1 ||
      (batch.pageCount !== null && pageNumber > batch.pageCount))
  ) {
    return Response.json({ error: "Invalid PDF page" }, { status: 400 });
  }

  const signedUrl = new URL(await createPdfReadUrl(batch.storageKey));
  if (pageNumber !== null) signedUrl.hash = `page=${pageNumber}`;
  return new Response(null, {
    status: 302,
    headers: {
      Location: signedUrl.toString(),
      "Cache-Control": "private, no-store",
    },
  });
}
