CREATE TABLE "donation_records" (
	"id" serial PRIMARY KEY,
	"identity_id" text NOT NULL,
	"amount_cents" integer NOT NULL,
	"fund" text DEFAULT 'general' NOT NULL,
	"occurred_on" text NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "event_rsvps" (
	"id" serial PRIMARY KEY,
	"identity_id" text NOT NULL,
	"event_slug" text NOT NULL,
	"event_title" text NOT NULL,
	"guests" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "member_profiles" (
	"identity_id" text PRIMARY KEY,
	"email" text NOT NULL,
	"display_name" text DEFAULT '' NOT NULL,
	"anchor_word" text DEFAULT '' NOT NULL,
	"favorite_element" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE UNIQUE INDEX "member_event_unique" ON "event_rsvps" ("identity_id","event_slug");