CREATE TABLE "document_batches" (
	"id" serial PRIMARY KEY NOT NULL,
	"source_name" varchar(255) NOT NULL,
	"content_hash" varchar(64) NOT NULL,
	"uploader_id" varchar(255) NOT NULL,
	"file_size" integer NOT NULL,
	"page_count" integer,
	"chunk_count" integer DEFAULT 0 NOT NULL,
	"status" varchar(32) DEFAULT 'processing' NOT NULL,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "documents" ADD COLUMN "batch_id" integer;--> statement-breakpoint
ALTER TABLE "documents" ADD COLUMN "chunk_index" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "document_batches_content_hash_idx" ON "document_batches" USING btree ("content_hash");--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_batch_id_document_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."document_batches"("id") ON DELETE cascade ON UPDATE no action;