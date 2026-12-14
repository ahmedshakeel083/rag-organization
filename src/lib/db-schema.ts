import {
  pgTable,
  serial,
  text,
  varchar,
  integer,
  timestamp,
  vector,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const documentBatches = pgTable(
  "document_batches",
  {
    id: serial("id").primaryKey(),
    sourceName: varchar("source_name", { length: 255 }).notNull(),
    contentHash: varchar("content_hash", { length: 64 }).notNull(),
    uploaderId: varchar("uploader_id", { length: 255 }).notNull(),
    fileSize: integer("file_size").notNull(),
    pageCount: integer("page_count"),
    chunkCount: integer("chunk_count").notNull().default(0),
    storageKey: text("storage_key"),
    status: varchar("status", { length: 32 }).notNull().default("processing"),
    error: text("error"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (table) => [uniqueIndex("document_batches_content_hash_idx").on(table.contentHash)]
);

export const documents = pgTable(
  "documents",
  {
    id: serial("id").primaryKey(),
    batchId: integer("batch_id")
      .notNull()
      .references(() => documentBatches.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    embedding: vector("embedding", { dimensions: 1536 }),
    chunkIndex: integer("chunk_index").notNull().default(0),
    pageNumber: integer("page_number"),
  },
  (table) => [
    index("embeddingIndex").using(
      "hnsw",
      table.embedding.op("vector_cosine_ops"))
    ]
)

export { chatConversations, chatFeedback, chatMessages } from "./chat/db-schema";

export type InsertDocument = typeof documents.$inferInsert
export type SelectDocument = typeof documents.$inferSelect