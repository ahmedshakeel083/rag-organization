import { eq } from "drizzle-orm";
import { db } from "@/lib/db-config";
import { documentBatches, documents } from "@/lib/db-schema";

type NewBatch = {
  sourceName: string;
  contentHash: string;
  uploaderId: string;
  fileSize: number;
};

type Reservation =
  | { status: "reserved"; batchId: number }
  | { status: "completed"; batchId: number }
  | { status: "processing" };

export async function reserveDocumentBatch(input: NewBatch): Promise<Reservation> {
  const existing = await db
    .select({ id: documentBatches.id, status: documentBatches.status })
    .from(documentBatches)
    .where(eq(documentBatches.contentHash, input.contentHash))
    .limit(1);

  if (existing[0]?.status === "completed") {
    return { status: "completed", batchId: existing[0].id };
  }
  if (existing[0] && existing[0].status !== "failed") {
    return { status: "processing" };
  }
  if (existing[0]) await removeFailedBatch(existing[0].id);

  const inserted = await db
    .insert(documentBatches)
    .values({ ...input, status: "processing" })
    .onConflictDoNothing({ target: documentBatches.contentHash })
    .returning({ id: documentBatches.id });

  if (inserted[0]) return { status: "reserved", batchId: inserted[0].id };

  const concurrent = await db
    .select({ id: documentBatches.id, status: documentBatches.status })
    .from(documentBatches)
    .where(eq(documentBatches.contentHash, input.contentHash))
    .limit(1);

  if (concurrent[0]?.status === "completed") {
    return { status: "completed", batchId: concurrent[0].id };
  }
  return { status: "processing" };
}

async function removeFailedBatch(batchId: number) {
  await db.delete(documents).where(eq(documents.batchId, batchId));
  await db.delete(documentBatches).where(eq(documentBatches.id, batchId));
}
