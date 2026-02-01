CREATE TABLE "form" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"submit_label" text DEFAULT 'Submit',
	"success_message" text DEFAULT 'Thank you! Your form has been submitted.',
	"success_redirect_url" text,
	"settings" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "form_field" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"form_id" uuid NOT NULL,
	"field_type" text NOT NULL,
	"label" text NOT NULL,
	"name" text NOT NULL,
	"placeholder" text,
	"help_text" text,
	"order" integer DEFAULT 0 NOT NULL,
	"config" jsonb,
	"required" boolean DEFAULT false,
	"conditions" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "form_submission" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"form_id" uuid NOT NULL,
	"data" jsonb NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"page_url" text,
	"status" text DEFAULT 'received',
	"processing_log" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "form" ADD CONSTRAINT "form_project_id_project_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_field" ADD CONSTRAINT "form_field_form_id_form_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."form"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_submission" ADD CONSTRAINT "form_submission_form_id_form_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."form"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "form_field_form_id_order_idx" ON "form_field" USING btree ("form_id","order");--> statement-breakpoint
CREATE INDEX "form_submission_form_id_idx" ON "form_submission" USING btree ("form_id");--> statement-breakpoint
CREATE INDEX "form_submission_created_at_idx" ON "form_submission" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "form_submission_status_idx" ON "form_submission" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "pages_project_slug_unique" ON "page" USING btree ("project_id","slug");