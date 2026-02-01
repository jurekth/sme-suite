ALTER TABLE "page" ADD COLUMN "content" jsonb;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "settings" jsonb DEFAULT '{}'::jsonb;