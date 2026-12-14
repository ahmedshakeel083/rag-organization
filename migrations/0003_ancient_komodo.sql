ALTER TABLE "documents" ALTER COLUMN "batch_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "documents" ADD COLUMN "page_number" integer;