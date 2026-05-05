CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE "public"."media_status" AS ENUM('pending', 'uploaded', 'failed');
CREATE TYPE "public"."media_type" AS ENUM('image', 'video', 'document', 'other');

CREATE TABLE "user" (
    "id" text PRIMARY KEY NOT NULL,
    "name" text NOT NULL,
    "email" text NOT NULL,
    "email_verified" boolean DEFAULT false NOT NULL,
    "image" text,
    "stripe_customer_id" text,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "user_email_unique" UNIQUE("email")
);

CREATE TABLE "verification" (
    "id" text PRIMARY KEY NOT NULL,
    "identifier" text NOT NULL,
    "value" text NOT NULL,
    "expires_at" timestamp NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "account" (
    "id" text PRIMARY KEY NOT NULL,
    "account_id" text NOT NULL,
    "provider_id" text NOT NULL,
    "user_id" text NOT NULL,
    "access_token" text,
    "refresh_token" text,
    "id_token" text,
    "access_token_expires_at" timestamp,
    "refresh_token_expires_at" timestamp,
    "scope" text,
    "password" text,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp NOT NULL,
    CONSTRAINT "account_user_id_user_id_fk"
        FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action
);

CREATE TABLE "session" (
    "id" text PRIMARY KEY NOT NULL,
    "expires_at" timestamp NOT NULL,
    "token" text NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp NOT NULL,
    "ip_address" text,
    "user_agent" text,
    "user_id" text NOT NULL,
    CONSTRAINT "session_token_unique" UNIQUE("token"),
    CONSTRAINT "session_user_id_user_id_fk"
        FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action
);

CREATE TABLE "subscription" (
    "id" text PRIMARY KEY NOT NULL,
    "plan" text NOT NULL,
    "reference_id" text NOT NULL,
    "stripe_customer_id" text,
    "stripe_subscription_id" text,
    "status" text DEFAULT 'incomplete' NOT NULL,
    "period_start" timestamp,
    "period_end" timestamp,
    "trial_start" timestamp,
    "trial_end" timestamp,
    "cancel_at_period_end" boolean DEFAULT false NOT NULL,
    "cancel_at" timestamp,
    "canceled_at" timestamp,
    "ended_at" timestamp,
    "seats" integer,
    "billing_interval" text,
    "stripe_schedule_id" text,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "project" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "name" text NOT NULL,
    "user_owner_id" text NOT NULL,
    "settings" jsonb DEFAULT '{}'::jsonb,
    "subdomain" text,
    "is_published" boolean DEFAULT false NOT NULL,
    "published_at" timestamp,
    CONSTRAINT "project_user_owner_id_user_id_fk"
        FOREIGN KEY ("user_owner_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action,
    CONSTRAINT "project_subdomain_unique" UNIQUE("subdomain")
);

CREATE TABLE "page" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "project_id" uuid NOT NULL,
    "name" text NOT NULL,
    "slug" text NOT NULL,
    "content" jsonb,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "page_project_id_project_id_fk"
        FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE cascade ON UPDATE no action
);

CREATE TABLE "site_layout" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "project_id" uuid NOT NULL,
    "slot" text NOT NULL,
    "content" jsonb DEFAULT '{"rootOrder":[],"nodes":{}}'::jsonb NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "site_layout_project_id_project_id_fk"
        FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE cascade ON UPDATE no action
);

CREATE TABLE "project_domain" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "project_id" uuid NOT NULL,
    "hostname" text NOT NULL,
    "kind" text NOT NULL,
    "status" text DEFAULT 'pending_dns' NOT NULL,
    "verification_token" text NOT NULL,
    "verified_at" timestamp,
    "last_checked_at" timestamp,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "project_domain_project_id_project_id_fk"
        FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE cascade ON UPDATE no action
);

CREATE TABLE "blog_post" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "project_id" uuid NOT NULL,
    "title" text NOT NULL,
    "slug" text NOT NULL,
    "excerpt" text DEFAULT '' NOT NULL,
    "content" text DEFAULT '' NOT NULL,
    "status" text DEFAULT 'draft' NOT NULL,
    "published_at" timestamp,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "blog_post_project_id_project_id_fk"
        FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE cascade ON UPDATE no action
);

CREATE TABLE "media" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "project_id" uuid NOT NULL,
    "filename" text NOT NULL,
    "original_filename" text NOT NULL,
    "mime_type" text NOT NULL,
    "size" integer NOT NULL,
    "s3_key" text NOT NULL,
    "s3_bucket" text NOT NULL,
    "type" "public"."media_type" DEFAULT 'other' NOT NULL,
    "status" "public"."media_status" DEFAULT 'pending' NOT NULL,
    "alt" text,
    "width" integer,
    "height" integer,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "media_s3_key_unique" UNIQUE("s3_key"),
    CONSTRAINT "media_project_id_project_id_fk"
        FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE cascade ON UPDATE no action
);

CREATE INDEX "account_userId_idx" ON "account" USING btree ("user_id");
CREATE INDEX "session_userId_idx" ON "session" USING btree ("user_id");
CREATE INDEX "verification_identifier_idx" ON "verification" USING btree ("identifier");
CREATE INDEX "subscription_referenceId_idx" ON "subscription" USING btree ("reference_id");
CREATE INDEX "subscription_stripeSubscriptionId_idx" ON "subscription" USING btree ("stripe_subscription_id");
CREATE UNIQUE INDEX "pages_project_slug_unique" ON "page" USING btree ("project_id","slug");
CREATE UNIQUE INDEX "site_layout_project_slot_unique" ON "site_layout" USING btree ("project_id","slot");
CREATE UNIQUE INDEX "project_domain_hostname_unique" ON "project_domain" USING btree ("hostname");
CREATE UNIQUE INDEX "project_domain_project_id_unique" ON "project_domain" USING btree ("project_id");
CREATE UNIQUE INDEX "blog_posts_project_slug_unique" ON "blog_post" USING btree ("project_id","slug");
