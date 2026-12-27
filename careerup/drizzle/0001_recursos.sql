CREATE TYPE "public"."resource_category" AS ENUM('carta', 'email', 'guia', 'portefolio');--> statement-breakpoint
CREATE TABLE "resources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"category" "resource_category" NOT NULL,
	"summary" text NOT NULL,
	"body" text NOT NULL,
	"access" "plan" DEFAULT 'premium' NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "resources_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE INDEX "resources_list_idx" ON "resources" USING btree ("published","category");