ALTER TABLE "form" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "form_field" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "form_submission" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "todo" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "form" CASCADE;--> statement-breakpoint
DROP TABLE "form_field" CASCADE;--> statement-breakpoint
DROP TABLE "form_submission" CASCADE;--> statement-breakpoint
DROP TABLE "todo" CASCADE;--> statement-breakpoint
ALTER TABLE "page" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "subdomain" text;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "is_published" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "published_at" timestamp;--> statement-breakpoint
ALTER TABLE "project" ADD CONSTRAINT "project_subdomain_unique" UNIQUE("subdomain");